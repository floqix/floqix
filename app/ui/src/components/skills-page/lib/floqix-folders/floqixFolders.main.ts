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
// copied once Floqix finds it: a while after the app starts, and as the Skills page opens. A
// project gets its folder, with copies of all you've added by then, as soon as the app has the
// project, or the first time after that that it's connected to the project's container or SSH
// host.
//
// The app keeps no record of what it has copied where: each folder says what it has, and gets
// what it lacks. So what couldn't be copied, as while a host was offline, is copied later, what
// couldn't be deleted goes then too, and a copy that's deleted by hand comes back.
import { app } from 'electron';
import type { CheckedCopy, Plugin } from '../../../../lib/bridge.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { ProjectSwitches } from '../../../../lib/projectSwitches.ts';
import { SessionStore } from '../../../../services/session-store/sessionStore.main.ts';
import type { ClaudeMcp } from '../claude-mcp/claudeMcp.main.ts';
import type { ClaudePlugins } from '../claude-plugins/claudePlugins.main.ts';
import { CopyStates } from '../copy-state/copyStates.ts';
import { Skills } from '../skills/skills.main.ts';
import type { Customization } from './customization/customization.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import type { KeptProject } from './KeptProject.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

export class FloqixFolders {
  // How long after the app starts it first asks Claude Code for your plugins, so as not to slow
  // the start.
  private static readonly FIRST_MS = 10_000;

  private readonly claudePlugins: ClaudePlugins;
  private readonly claudeMcp: ClaudeMcp;
  // Each folder, by where its project is (see keep), and each project, by its ID.
  private folders = new Map<string, ProjectFloqixFolder>();
  private projects = new Map<number, KeptProject>();
  // Your plugins, as Claude Code last listed them, or none until it has.
  private plugins: Plugin[] = [];
  // What you've added, while it's being read (see customizations).
  private reading?: Promise<Customization[]>;
  // What to call once Floqix has copied to a project (see onCopied).
  private readonly copiedListeners: ((projectId: number) => void)[] = [];

  // The folders of the projects that the page reads or saves from now on, with the plugins and
  // the MCP servers that claudePlugins and claudeMcp have. HostClients, imported above, hears of
  // the page's hosts first, so a project's host has its client by the time the project is here.
  constructor(claudePlugins: ClaudePlugins, claudeMcp: ClaudeMcp) {
    this.claudePlugins = claudePlugins;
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
    const { plugins } = await this.claudePlugins.check();
    this.plugins = plugins ?? this.plugins;
    await this.fill([...this.folders.values()]);
  }

  // How the copies in the project with the ID projectId are of what has its ID in ids, and is
  // copied, once what's being copied there is done. What's off there has none, whatever the folder
  // still has. None for a project that the page hasn't saved yet, or one on a host that the app has
  // no way to reach.
  async check(ids: string[], projectId: number) {
    const project = this.projects.get(projectId);
    if (!project) return [];
    return project.folder.check((await this.customizations()).filter(({ id }) => ids.includes(id) && project.switches.isOn(id)));
  }

  // Copies what has the ID id to the project with the ID projectId, in place of the copy there,
  // and says how the copy then is.
  async resync(id: string, projectId: number): Promise<CheckedCopy> {
    const customization = (await this.customizations()).find((each) => each.id === id);
    const project = this.projects.get(projectId);
    if (!project) return { id, state: CopyStates.FAILED.text, problem: "Floqix can't find the project." };
    if (!project.switches.isOn(id)) return { id, state: CopyStates.OFF.text };
    if (!customization) return { id, state: CopyStates.FAILED.text, problem: "It isn't on your local machine any more." };
    return project.folder.resync(customization);
  }

  // Keeps each project in what the page saved (tabs), with its folder, and fills the folders that
  // are new here, and those where something has been turned on or off. A project whose container or
  // SSH host the app can't connect to yet, as it has no client of it, is left out until it can.
  private keep(tabs: unknown) {
    const before = this.folders;
    this.folders = new Map();
    this.projects = new Map();
    for (const { id, path: project, hostId, customizationsOff } of FloqixFolders.projectsIn(tabs)) {
      const host = hostId === undefined ? undefined : HostClients.of(hostId);
      if (hostId !== undefined && !host) continue;
      const key = `${hostId ?? HostClients.LOCAL_ID}:${project}`;
      const folder = this.folders.get(key) ?? before.get(key) ?? new ProjectFloqixFolder(project, host);
      this.folders.set(key, folder);
      this.projects.set(id, { folder, switches: new ProjectSwitches(customizationsOff) });
    }
    void this.fill([...this.folders].filter(([key, folder]) => this.switchFolder(folder) || !before.has(key)).map(([, folder]) => folder));
  }

  // Has folder go by what's on in the projects there, and says whether that changes what it should
  // have. What's off in only some of them stays, as Claude has it in the others.
  private switchFolder(folder: ProjectFloqixFolder) {
    const sharing = [...this.projects.values()].filter((project) => project.folder === folder);
    return folder.switchTo(ProjectSwitches.shared(sharing.map(({ switches }) => switches)));
  }

  // Copies to each of folders what it has no copy of yet, and deletes there what's off.
  private async fill(folders: ProjectFloqixFolder[]) {
    if (folders.length === 0) return;
    const customizations = await this.customizations();
    await this.copyTo(folders, (folder) => folder.fill(customizations));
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
    const all = [...skills, ...PluginCustomization.installedByYou(this.plugins), ...mcpServers];
    return [...new Map(all.map((each) => [each.id, each])).values()];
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
        (project.customizationsOff === undefined || Array.isArray(project.customizationsOff)),
    );
  }
}
