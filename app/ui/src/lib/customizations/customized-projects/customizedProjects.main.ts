// Runs in the main process (see the top of main.ts): your projects, with what Claude has in each of what
// you've added to it: the skills in your list on the Skills page, the plugins you've installed, and the
// MCP servers in your own Claude Code settings, but for those that you've turned off in the project (see
// ProjectSwitches).
//
// As the user asked, Floqix writes nothing in a project's folder for that. On the local machine, where
// yours are, claude loads your skills from where they are, and has the rest by itself (see
// LocalSessionCustomizations). A container or an SSH host has one folder of copies, for every project on
// it (see HostCopies). Each time a claude is to start there, Floqix first sends it what has changed, so
// there's nothing for you to sync (see HostSessionCustomizations).
//
// Versions 1.11.0 and 1.12.0 of the app had a .floqix folder with copies in each project's folder, which
// this takes out again (see ProjectFloqixFolder): on the local machine a while after the app starts, and
// on a host each time the app connects to it, as the copies stay while a claude there still uses them.
import path from 'node:path';
import timers from 'node:timers/promises';
import { app } from 'electron';
import { LinkedSkills } from '../../../../../host/src/linked-skills/linkedSkills.ts';
import { SessionStore } from '../../../services/session-store/sessionStore.main.ts';
import { AppInstance } from '../../app-instance/appInstance.main.ts';
import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';
import { HostClients } from '../../host-clients/hostClients.main.ts';
import type { CopyProblems } from '../../interfaces/CopyProblems.ts';
import { ProjectSwitches } from '../../projectSwitches.ts';
import { Skills } from '../../skills/skills.main.ts';
import type { ClaudeMcpServers } from '../claude-mcp-servers/claudeMcpServers.main.ts';
import type { ClaudePlugins } from '../claude-plugins/claudePlugins.main.ts';
import { AddedCustomizations } from './added-customizations/addedCustomizations.main.ts';
import type { CustomizedProject } from './CustomizedProject.main.ts';
import { HostCopies } from './host-copies/hostCopies.main.ts';
import { ProjectFloqixFolder } from './projectFloqixFolder.main.ts';
import { HostSessionCustomizations } from './session-customizations/hostSessionCustomizations.main.ts';
import { LocalSessionCustomizations } from './session-customizations/localSessionCustomizations.main.ts';
import { SessionCopies } from './session-customizations/sessionCopies.main.ts';

export class CustomizedProjects {
  // How long after the app starts it does what can wait, so as not to slow the start.
  private static readonly TIDY_MS = 10_000;
  // How long refresh takes at most.
  private static readonly REFRESH_MS = 2_000;
  // The folder of the links to your skills, in the app's data folder.
  private static readonly LINKS = 'skill-links';

  private readonly claudeMcpServers: ClaudeMcpServers;
  private readonly added: AddedCustomizations;
  // Each project, by its ID.
  private projects = new Map<number, CustomizedProject>();
  // The copies on each host, by the app's client of it.
  private readonly hostCopies = new WeakMap<HostClient, HostCopies>();
  private linkedSkills?: LinkedSkills;

  // Those that the page reads or saves from now on, with the plugins that claudePlugins has and the MCP
  // servers that claudeMcpServers has. HostClients, imported above, hears of the page's hosts first, so
  // a project's host has its client by the time the project is here.
  constructor(claudePlugins: ClaudePlugins, claudeMcpServers: ClaudeMcpServers) {
    this.claudeMcpServers = claudeMcpServers;
    this.added = new AddedCustomizations(Skills.inList, claudePlugins, claudeMcpServers);
    SessionStore.onTabs((tabs) => this.keep(tabs));
    HostClients.onClient((client) =>
      client.onStatus((status) => {
        if (status === 'connected') void this.clearFloqixFolders(client);
      }),
    );
    void app.whenReady().then(() => setTimeout(() => void this.tidy(), CustomizedProjects.TIDY_MS));
  }

  // What the claude of a session in the project with the ID projectId has of what you've added, as
  // its switches are now (see SessionCustomizations), or undefined for a project that the page hasn't
  // saved yet, or one on a host that the app has no way to reach.
  forClaudeIn(projectId: number) {
    const project = this.projects.get(projectId);
    if (!project) return undefined;
    const { path: folder, host, switches } = project;
    const copies = new SessionCopies(folder, this.added, () => this.copiesOn(host ?? HostClients.local()));
    const options = { switches, skillFolders: Skills.folders(), copies };
    if (host) return new HostSessionCustomizations(options);
    return new LocalSessionCustomizations({ ...options, project: folder, claudeMcpServers: this.claudeMcpServers, links: this.links() });
  }

  // Finds out what you've changed of what you've added, for forClaudeIn to go by, and resolves once it
  // has, or after a moment, as your message waits for it. Only a project on a host takes that, as a claude
  // on the local machine has yours as they are.
  async refresh(projectId: number) {
    if (!this.projects.get(projectId)?.host) return;
    const read = this.added.read().catch(CustomizedProjects.logUnread);
    await Promise.race([read, timers.setTimeout(CustomizedProjects.REFRESH_MS, undefined, { ref: false })]);
  }

  // Finds out which plugins you have in Claude Code now, as you may have changed them there, or are about
  // to on the Skills page.
  checkPlugins() {
    return this.added.askForPlugins();
  }

  // Why each of your skills and plugins that can't be copied to a host can't be, as they are now, or
  // none while you have no host.
  async copyProblems(): Promise<CopyProblems> {
    if (!HostClients.hasAny()) return {};
    await this.checkPlugins();
    const { problems } = await this.added.read();
    return problems;
  }

  // Keeps each project in what the page saved (tabs). One whose container or SSH host the app can't
  // connect to yet, as it has no client of it, is left out until it can.
  private keep(tabs: unknown) {
    this.projects = new Map();
    for (const { id, path: folder, hostId, customizationsOff } of CustomizedProjects.projectsIn(tabs)) {
      const host = hostId === undefined ? undefined : HostClients.of(hostId);
      if (hostId === undefined || host) this.projects.set(id, { path: folder, host, switches: new ProjectSwitches(customizationsOff) });
    }
  }

  // Does what can wait until the app has started: when you have a host, reads what you've added, as that
  // takes the longest the first time, and a message would wait for it (see refresh); takes out what
  // earlier versions wrote in the projects on the local machine; and deletes the links that haven't been
  // used for a while.
  private async tidy() {
    if (HostClients.hasAny()) void this.added.readWithPlugins().catch(CustomizedProjects.logUnread);
    await this.clearFloqixFolders();
    await this.links().deleteUnused();
  }

  // Takes out what earlier versions of the app wrote in the folder of each project on the host that host
  // is the app's client of, or on the local machine.
  private async clearFloqixFolders(host?: HostClient) {
    const folders = new Set([...this.projects.values()].filter((project) => project.host === host).map((project) => project.path));
    for (const folder of folders) await new ProjectFloqixFolder(folder, AppInstance.id(), host).clear();
  }

  private copiesOn(host: HostClient) {
    const copies = this.hostCopies.get(host) ?? new HostCopies(host);
    this.hostCopies.set(host, copies);
    return copies;
  }

  // The links to your skills, made once they're needed, as main.ts sets the app's data folder only once
  // it has imported this.
  private links() {
    this.linkedSkills ??= new LinkedSkills(path.join(app.getPath('userData'), CustomizedProjects.LINKS), (message) => console.error(message));
    return this.linkedSkills;
  }

  private static logUnread(error: unknown) {
    console.error(`Couldn't read what you've added to Claude: ${error instanceof Error ? error.message : String(error)}`);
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
