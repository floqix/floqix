// Runs in the main process (see the top of main.ts): the .floqix folder that the user asked for
// in every project, on the local machine, in a container and on an SSH host, with copies of what
// you've added to Claude: the skills in your list on the Skills page, the plugins you've
// installed, and the MCP servers in your own Claude Code settings (see ProjectFloqixFolder, and
// Customization, for what's copied).
//
// As the user asked, each is copied once, as you add it, and not again as it changes. You add a
// skill here, so it's copied at once, but a plugin or an MCP server in Claude Code, so it's
// copied once Floqix finds it: a while after the app starts, and as the Skills page opens. A
// project gets its folder, with copies of all you've added by then, as soon as the app has the
// project, or the first time after that that it's connected to the project's container or SSH
// host.
//
// The app keeps no record of what it has copied where: each folder says what it has, and gets
// what it lacks. So what couldn't be copied, as while a host was offline, is copied later, and a
// copy that's deleted comes back.
import { app } from 'electron';
import type { Plugin } from '../../../../lib/bridge.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { SessionStore } from '../../../../services/session-store/sessionStore.main.ts';
import type { ClaudeMcp } from '../claude-mcp/claudeMcp.main.ts';
import type { ClaudePlugins } from '../claude-plugins/claudePlugins.main.ts';
import { Skills } from '../skills/skills.main.ts';
import type { Customization } from './customization/customization.main.ts';
import { McpServerCustomization } from './customization/mcpServerCustomization.main.ts';
import { PluginCustomization } from './customization/pluginCustomization.main.ts';
import { SkillCustomization } from './customization/skillCustomization.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';

export class FloqixFolders {
  // How long after the app starts it first asks Claude Code for your plugins, so as not to slow
  // the start.
  private static readonly FIRST_MS = 10_000;

  private readonly claudePlugins: ClaudePlugins;
  private readonly claudeMcp: ClaudeMcp;
  // Each project's folder, by where the project is (see keep).
  private folders = new Map<string, ProjectFloqixFolder>();
  // Your plugins, as Claude Code last listed them, or none until it has.
  private plugins: Plugin[] = [];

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

  // Copies the skills in skillFolders, just added to your list, to every project, each in place
  // of any copy there by its name, as of one you had before.
  copySkills(skillFolders: string[]) {
    const skills = skillFolders.map((folder) => new SkillCustomization(folder));
    for (const folder of this.folders.values()) void folder.copy(skills);
  }

  // Copies to every project what it has no copy of yet, once Claude Code has said which plugins
  // it has now.
  async copyMissing() {
    const { plugins } = await this.claudePlugins.check();
    this.plugins = plugins ?? this.plugins;
    await this.fill([...this.folders.values()]);
  }

  // Keeps the folder of each project in what the page saved (tabs), and fills those that are new
  // here. A project whose container or SSH host the app can't connect to yet, as it has no client
  // of it, is left out until it can.
  private keep(tabs: unknown) {
    const before = this.folders;
    this.folders = new Map();
    for (const { path: project, hostId } of FloqixFolders.projectsIn(tabs)) {
      const host = hostId === undefined ? undefined : HostClients.of(hostId);
      if (hostId !== undefined && !host) continue;
      const key = `${hostId ?? HostClients.LOCAL_ID}:${project}`;
      this.folders.set(key, before.get(key) ?? new ProjectFloqixFolder(project, host));
    }
    void this.fill([...this.folders].filter(([key]) => !before.has(key)).map(([, folder]) => folder));
  }

  // Copies to each of folders what it has no copy of yet.
  private async fill(folders: ProjectFloqixFolder[]) {
    if (folders.length === 0) return;
    const customizations = await this.customizations();
    await Promise.all(folders.map((folder) => folder.copyMissing(customizations)));
  }

  // What you've added that is copied, as it is now.
  private async customizations(): Promise<Customization[]> {
    const skills = (await Skills.inList()).filter((skill) => !skill.missing).map((skill) => new SkillCustomization(skill.path));
    const mcpServers = this.claudeMcp.added().map((server) => new McpServerCustomization(server));
    return [...skills, ...PluginCustomization.installedByYou(this.plugins), ...mcpServers];
  }

  // Where each project in what the page saved (tabs) is, each checked, as it comes from the page.
  private static projectsIn(tabs: unknown): { path: string; hostId?: number }[] {
    const projects = typeof tabs === 'object' && tabs !== null && 'projects' in tabs ? tabs.projects : undefined;
    if (!Array.isArray(projects)) return [];
    return projects.filter((project) => typeof project?.path === 'string' && (project.hostId === undefined || Number.isSafeInteger(project.hostId)));
  }
}
