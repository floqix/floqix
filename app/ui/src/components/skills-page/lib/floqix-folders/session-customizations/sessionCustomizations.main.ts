// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project has of what you've added to Claude, by the
// project's switches as they are when it starts (see ProjectSwitches). What's on, it loads from the
// copies in the project's .floqix folder (copies), unless it has it there anyway. What's off, its
// settings turn off (settings), where it would have it all the same.
//
// On the local machine, that goes for much of it, as Claude Code has your personal skills, your MCP
// servers and your plugins there in every session (see LocalSessionCustomizations). On a host, it
// has only what's there (see HostSessionCustomizations).
//
// A claude keeps what it started with for as long as it runs. So once the switches have changed, or
// the skills in your list or the copies have (see isSameAs), the chat's next message starts another
// (see TabClaudeManager.ask).
import path from 'node:path';
import { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import { ClaudeMcpServers } from '../../claude-mcp-servers/claudeMcpServers.main.ts';
import { CustomizationIds } from '../../../../../lib/customizationIds.ts';
import type { KeptCustomizations } from './interfaces/KeptCustomizations.main.ts';
import type { SessionCustomizationsOptions } from './interfaces/SessionCustomizationsOptions.main.ts';
import type { SessionCopies } from './sessionCopies.main.ts';

export abstract class SessionCustomizations {
  private readonly switches: ProjectSwitches;
  // As the links to the skills installed in a session lead to them (see SessionSkills.installed).
  protected readonly skillFolders: string[];
  private readonly sessionCopies: SessionCopies;

  constructor({ switches, skillFolders, copies }: SessionCustomizationsOptions) {
    this.switches = switches;
    this.skillFolders = skillFolders.map((folder) => path.resolve(folder));
    this.sessionCopies = copies;
  }

  // Which copies claude is to load, once they're in the project's folder (see SessionCopies.load).
  copies() {
    return this.sessionCopies.load();
  }

  // The settings that turn off what claude would have by itself, given the skills installed in its
  // session from the + menu (installed; see SessionSkills.installed), each folder by the name that
  // claude lists the skill by beside another of that name:
  // - A skill that's off is hidden by its folder's name, unless it's installed in the session,
  //   which then has it all the same.
  // - A skill that's both on in the project and installed in the session would be listed twice, so
  //   the one installed is hidden.
  // - A plugin that's off is disabled, with its skills and MCP servers. Its ID is its own
  //   wherever it's installed, so this holds for one that's on the host itself too.
  // - An MCP server that's off is blocked by its name, a claude.ai connector too, as claude has
  //   those of the account it's signed in to, wherever it runs.
  settings(installed = new Map<string, string>()): object {
    const { skills, plugins, mcpServers } = CustomizationIds.named(this.switches.customizationsOff());
    const installedIds = new Set([...installed.values()].map(CustomizationIds.ofSkill));
    const overrides = [
      ...skills.filter((name) => this.hasSkill(name)).map((name) => [name, installedIds.has(CustomizationIds.ofSkill(name)) ? 'on' : 'off']),
      ...[...installed].filter(([, folder]) => this.isLoaded(folder)).map(([name]) => [name, 'off']),
    ];
    const denied = mcpServers.filter((name) => ClaudeMcpServers.isConnector(name) || this.hasMcpServer(name));
    return {
      ...(overrides.length > 0 && { skillOverrides: Object.fromEntries(overrides) }),
      ...(plugins.length > 0 && { enabledPlugins: Object.fromEntries(plugins.map((id) => [id, false])) }),
      ...(denied.length > 0 && { deniedMcpServers: denied.map((serverName) => ({ serverName })) }),
    };
  }

  // What the app keeps of these with a claude that starts with them (see isSameAs).
  kept(): KeptCustomizations {
    const copies = this.sessionCopies.loaded();
    return { customizationsOff: this.switches.customizationsOff(), skillFolders: this.skillFolders, ...(copies && { copies }) };
  }

  // Whether a claude that started with kept, or with nothing of a project, has the same as one that
  // starts with these.
  isSameAs(kept?: KeptCustomizations) {
    if (!kept || !this.switches.isSameAs(new ProjectSwitches(kept.customizationsOff))) return false;
    return this.skillFolders.join('\n') === kept.skillFolders.join('\n') && this.sessionCopies.isSameAs(kept.copies);
  }

  // Whether the skill in folder is on in the project.
  isOn(folder: string) {
    return this.switches.isOn(CustomizationIds.ofSkill(folder));
  }

  // Whether the skill in folder is on in the project, but couldn't be copied there, as when it's too
  // large, and Claude Code finds none of its name by itself either, so that claude has it only where
  // it's installed in the session.
  isCopyMissing(folder: string) {
    const id = CustomizationIds.ofSkill(folder);
    return this.switches.isOn(id) && this.sessionCopies.lacks(id) && !this.findsSkill(path.basename(folder));
  }

  // Whether claude has a skill whose folder is called name from its copy in the project. It hasn't
  // where Claude Code finds one of that name by itself: claude has that one, and the copy isn't loaded
  // (see OwnCustomizations).
  isCopied(name: string) {
    const id = CustomizationIds.ofSkill(name);
    const isInList = this.skillFolders.some((folder) => CustomizationIds.ofSkill(folder) === id);
    return isInList && this.switches.isOn(id) && !this.sessionCopies.lacks(id) && !this.findsSkill(name);
  }

  // Whether Claude Code finds a skill whose folder is called name there by itself, yours or not.
  protected abstract findsSkill(name: string): boolean;

  // Whether claude has a skill of yours, whose folder is called name, without its copy.
  protected abstract hasSkill(name: string): boolean;

  // Whether claude has your MCP server called name without its copy.
  protected abstract hasMcpServer(name: string): boolean;

  // Whether claude has the skill in folder from its copy in the project. Of the skills in your list
  // whose folders have the same name, the copy is of the last (see FloqixFolders).
  private isLoaded(folder: string) {
    const id = CustomizationIds.ofSkill(folder);
    return this.isCopied(path.basename(folder)) && this.skillFolders.findLast((each) => CustomizationIds.ofSkill(each) === id) === folder;
  }
}
