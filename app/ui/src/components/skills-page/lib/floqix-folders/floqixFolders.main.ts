// Runs in the main process (see the top of main.ts): the .floqix folder that the user asked for
// in every project, on the local machine, in a container and on an SSH host, with copies of what
// you've added to Claude: the skills in your list on the Skills page, the plugins you've
// installed, and the MCP servers in your own Claude Code settings (see ProjectFloqixFolder, and
// Customization, for what's copied), but for those that you've turned off in the project (see
// ProjectSwitches), whose copies are deleted there.
//
// As the user asked, each is copied once, as you add it, and not again as it changes, until you
// resync it on the Skills page (resync), which says how each project's copies are (check). You
// add a skill here, so it's copied at once, but a plugin or an MCP server in Claude Code, so it's
// copied once Floqix finds it: a while after the app starts, as the Skills page or a project's
// opens, and as you come back to the window while it's open. A project gets its folder, with copies
// of all you've added by then, as soon as the app has the project, or the first time after that
// that it's connected to the project's container or SSH host. When you've just added it, they're
// copied anew, whatever its folder has from before (see AddedFolders).
//
// The app keeps no record of what it has copied where: each folder says what it has, and gets
// what it lacks. So what couldn't be copied, as while a host was offline, is copied later, what
// couldn't be deleted goes then too, and a copy that's deleted by hand comes back.
//
// The claude of a session in a project has what's on there: it starts with the copies, and with
// what turns off the rest (see forClaudeIn).
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import { AppInstance } from '../../../../lib/app-instance/appInstance.main.ts';
import type { CheckedCopy } from '../../../../lib/bridge.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import { SessionStore } from '../../../../services/session-store/sessionStore.main.ts';
import type { ClaudeMcp } from '../claude-mcp/claudeMcp.main.ts';
import type { ClaudePlugins } from '../claude-plugins/claudePlugins.main.ts';
import { CopyStates } from '../copy-state/copyStates.ts';
import { CustomizationIds } from '../customizationIds.ts';
import { Skills } from '../skills/skills.main.ts';
import type { Customization } from './customization/customization.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import { AddedFolders } from './addedFolders.main.ts';
import type { KeptProject } from './KeptProject.main.ts';
import { ListedPlugins } from './listedPlugins.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';
import { HostSessionCustomizations } from './session-customizations/hostSessionCustomizations.main.ts';
import { LocalSessionCustomizations } from './session-customizations/localSessionCustomizations.main.ts';

export class FloqixFolders {
  // How long after the app starts it first asks Claude Code for your plugins, so as not to slow
  // the start.
  private static readonly FIRST_MS = 10_000;

  // How long a claude that's about to start waits at most for its project's copies to be there. They
  // nearly always are already, and one that starts sooner than them only lacks those that aren't.
  private static readonly LOAD_MS = 10_000;

  private readonly plugins: ListedPlugins;
  private readonly claudeMcp: ClaudeMcp;
  // Each folder, by where its project is (see keep), and each project, by its ID.
  private folders = new Map<string, ProjectFloqixFolder>();
  private projects = new Map<number, KeptProject>();
  private readonly added = new AddedFolders();
  // What you've added, while it's being read (see customizations).
  private reading?: Promise<Customization[]>;
  // What to call once Floqix has copied to a project (see onCopied).
  private readonly copiedListeners: ((projectId: number) => void)[] = [];

  // The folders of the projects that the page reads or saves from now on, with the plugins and
  // the MCP servers that claudePlugins and claudeMcp have. HostClients, imported above, hears of
  // the page's hosts first, so a project's host has its client by the time the project is here.
  constructor(claudePlugins: ClaudePlugins, claudeMcp: ClaudeMcp) {
    this.plugins = new ListedPlugins(claudePlugins);
    this.claudeMcp = claudeMcp;
    SessionStore.onTabs((tabs) => this.keep(tabs));
    HostClients.onClient((client) =>
      client.onStatus((status) => {
        if (status === 'connected') void this.fill([...this.folders.values()].filter((folder) => folder.isOn(client)));
      }),
    );
    void app.whenReady().then(() => setTimeout(() => void this.copyMissing(), FloqixFolders.FIRST_MS));
  }

  // Calls listener with a project's ID each time Floqix has copied there by itself what it had
  // to, even when that was nothing, as what there is to copy may have changed.
  onCopied(listener: (projectId: number) => void) {
    this.copiedListeners.push(listener);
  }

  // Copies the skills in skillFolders, just added to your list, to every project that hasn't got
  // them off, each in place of any copy there by its name, as of one you had before.
  copySkills(skillFolders: string[]) {
    const skills = skillFolders.map((folder) => new SkillCustomization(folder));
    if (skills.length > 0) void this.copyTo([...this.folders.values()], (folder) => folder.copy(skills));
  }

  // Copies to every project what it has no copy of yet, once Claude Code has said which plugins
  // it has now.
  async copyMissing() {
    await this.plugins.askAgain();
    await this.fill([...this.folders.values()]);
  }

  // What the claude of a session in the project with the ID projectId has of what you've added, as
  // its switches are now (see SessionCustomizations), or undefined for a project that the page hasn't
  // saved yet, or one on a host that the app has no way to reach.
  forClaudeIn(projectId: number) {
    const project = this.projects.get(projectId);
    if (!project) return undefined;
    const { folder, switches } = project;
    const options = { switches, skillFolders: Skills.folders(), load: () => this.copiesToLoad(project) };
    return folder.isLocal() ? new LocalSessionCustomizations(options, folder.project, this.claudeMcp) : new HostSessionCustomizations(options);
  }

  // How the copies in the project with the ID projectId are of what has its ID in ids, and is
  // copied, once what's being copied there is done. What's off there has none, whatever the folder
  // still has. None for a project that the page hasn't saved yet, or one on a host that the app has
  // no way to reach. While Claude Code is being asked for your plugins, those of a plugin wait for
  // its answer.
  async check(ids: string[], projectId: number) {
    if (ids.some(CustomizationIds.isOfPlugin)) await this.plugins.answered();
    const customizations = await this.customizations();
    const project = this.projects.get(projectId);
    if (!project) return [];
    return project.folder.check(customizations.filter(({ id }) => ids.includes(id) && project.switches.isOn(id)));
  }

  // Copies what has the ID id to the project with the ID projectId, in place of the copy there,
  // and says how the copy then is. Claude Code says first which version of a plugin it has now.
  async resync(id: string, projectId: number): Promise<CheckedCopy> {
    if (CustomizationIds.isOfPlugin(id)) await this.plugins.askAgain();
    const customization = (await this.customizations()).find((each) => each.id === id);
    const project = this.projects.get(projectId);
    if (!project) return { id, state: CopyStates.FAILED.text, problem: "Floqix can't find the project." };
    if (!project.switches.isOn(id)) return { id, state: CopyStates.OFF.text };
    if (!customization) return { id, state: CopyStates.FAILED.text, problem: "It isn't on your local machine any more." };
    return project.folder.resync(customization);
  }

  // Keeps each project in what the page saved (tabs), with its folder, and fills the folders that
  // are new here, and those where something has been turned on or off. One that you've just added a
  // project in has everything copied anew. A project whose container or SSH host the app can't
  // connect to yet, as it has no client of it, is left out until it can.
  private keep(tabs: unknown) {
    const saved = FloqixFolders.projectsIn(tabs);
    const added = this.added.among(saved.map(FloqixFolders.placeOf));
    const before = this.folders;
    this.folders = new Map();
    this.projects = new Map();
    for (const project of saved) {
      const host = project.hostId === undefined ? undefined : HostClients.of(project.hostId);
      if (project.hostId !== undefined && !host) continue;
      const place = FloqixFolders.placeOf(project);
      const folder = this.folders.get(place) ?? before.get(place) ?? new ProjectFloqixFolder(project.path, AppInstance.id(), host);
      this.folders.set(place, folder);
      this.projects.set(project.id, { id: project.id, folder, switches: new ProjectSwitches(project.customizationsOff) });
    }
    const changed = [...this.folders].filter(([place, folder]) => this.switchFolder(folder) || !before.has(place));
    void this.refill(changed.filter(([place]) => added.has(place)).map(([, folder]) => folder));
    void this.fill(changed.filter(([place]) => !added.has(place)).map(([, folder]) => folder));
  }

  // Has folder go by what's on in the projects there, and says whether that changes what it should
  // have. What's off in only some of them stays, as Claude has it in the others.
  private switchFolder(folder: ProjectFloqixFolder) {
    const sharing = [...this.projects.values()].filter((project) => project.folder === folder);
    return folder.switchTo(ProjectSwitches.shared(sharing.map(({ switches }) => switches)));
  }

  // Which copies a claude that starts in project is to load, once they're there, or once it has
  // waited for them for LOAD_MS (see ProjectFloqixFolder.toLoad). On a host, it needs your plugins
  // listed first, which Claude Code hasn't done yet just after the app has started.
  private async copiesToLoad(project: KeptProject) {
    const late = sleep(FloqixFolders.LOAD_MS, undefined, { ref: false });
    if (!project.folder.isLocal()) await Promise.race([this.plugins.answeredOnce(), late]);
    return project.folder.toLoad(await this.customizations(), project, late);
  }

  // Copies to each of folders what it has no copy of yet, and deletes there what's off.
  private async fill(folders: ProjectFloqixFolder[]) {
    if (folders.length === 0) return;
    const customizations = await this.customizations();
    await this.copyTo(folders, (folder) => folder.fill(customizations));
  }

  // Copies to each of folders all that's on there, in place of any copies there, and deletes what's
  // off.
  private async refill(folders: ProjectFloqixFolder[]) {
    if (folders.length === 0) return;
    const customizations = await this.customizations();
    await this.copyTo(folders, (folder) => folder.refill(customizations));
  }

  // Has copy copy to each of folders, all at once, and tells the listeners of each project as its
  // own is done.
  private async copyTo(folders: ProjectFloqixFolder[], copy: (folder: ProjectFloqixFolder) => Promise<void>) {
    await Promise.all(
      folders.map(async (folder) => {
        await copy(folder);
        for (const [id, project] of this.projects) {
          if (project.folder === folder) this.copiedListeners.forEach((listener) => listener(id));
        }
      }),
    );
  }

  // What you've added that is copied, as it is now. Those who ask while it's being read share what
  // comes of it, so that each skill and plugin is read once for the copies in every project to be
  // compared with it, when they're all checked together.
  private customizations() {
    this.reading ??= this.readCustomizations().finally(() => {
      this.reading = undefined;
    });
    return this.reading;
  }

  // Of two that have the same ID, as skills in folders of the same name have, only the last, which
  // you added later, is copied.
  private async readCustomizations(): Promise<Customization[]> {
    const skills = (await Skills.inList()).filter((skill) => !skill.missing).map((skill) => new SkillCustomization(skill.path));
    const mcpServers = this.claudeMcp.added().map((server) => new McpServerCustomization(server));
    const all = [...skills, ...PluginCustomization.installedByYou(this.plugins.last()), ...mcpServers];
    return [...new Map(all.map((each) => [each.id, each])).values()];
  }

  // Where a project is: its folder (path) and the host that's on (hostId), if it isn't on the local
  // machine.
  private static placeOf({ path, hostId = HostClients.LOCAL_ID }: { path: string; hostId?: number }) {
    return `${hostId}:${path}`;
  }

  // Each project in what the page saved (tabs), with where it is and what's off in it, checked, as
  // it comes from the page.
  private static projectsIn(tabs: unknown): { id: number; path: string; hostId?: number; customizationsOff?: string[] }[] {
    const projects = typeof tabs === 'object' && tabs !== null && 'projects' in tabs ? tabs.projects : undefined;
    if (!Array.isArray(projects)) return [];
    return projects.filter(
      (project) =>
        Number.isSafeInteger(project?.id) &&
        typeof project.path === 'string' &&
        (project.hostId === undefined || Number.isSafeInteger(project.hostId)) &&
        (project.customizationsOff === undefined ||
          (Array.isArray(project.customizationsOff) && project.customizationsOff.every((id: unknown) => typeof id === 'string'))),
    );
  }
}
