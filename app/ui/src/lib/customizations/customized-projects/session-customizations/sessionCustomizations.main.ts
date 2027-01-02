// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project has of what you've added to Claude, by the
// project's switches as they are when it starts (see ProjectSwitches). What's on, Floqix has it load
// (args and toLoad), unless it has it there anyway. What's off, its settings turn off (settings),
// where it would have it all the same.
//
// On the local machine, that goes for much of it, as Claude Code has your personal skills, your MCP
// servers and your plugins there in every session (see LocalSessionCustomizations). On a host, it
// has only what's there (see HostSessionCustomizations).
//
// A claude keeps what it started with for as long as it runs. So once the switches have changed, or
// the skills in your list or what it's given of yours have (see isSameAs), the chat's next message
// starts another (see TabClaudeManager.ask).
import path from 'node:path';
import type { CustomizationsToLoad } from '../../../../../../host/src/protocol/interfaces/CustomizationsToLoad.ts';
import { CustomizationIds } from '../../../customizationIds.ts';
import { ProjectSwitches } from '../../../projectSwitches.ts';
import { ClaudeMcpServers } from '../../claude-mcp-servers/claudeMcpServers.main.ts';
import type { KeptCustomizations } from './interfaces/KeptCustomizations.main.ts';
import type { SessionCustomizationsOptions } from './interfaces/SessionCustomizationsOptions.main.ts';
import type { SessionCopies } from './sessionCopies.main.ts';

export abstract class SessionCustomizations {
  protected readonly copies: SessionCopies;
  private readonly switches: ProjectSwitches;
  // As the links to the skills installed in a session lead to them (see
  // SessionSkillsFolder.installed).
  private readonly skillFolders: string[];

  constructor({ switches, skillFolders, copies }: SessionCustomizationsOptions) {
    this.copies = copies;
    this.switches = switches;
    this.skillFolders = skillFolders.map((folder) => path.resolve(folder));
  }

  // The arguments that have claude load what's on from where it is, for it to be started with.
  args(): string[] {
    return [];
  }

  // What claude is to load of what's on from copies, once they're there (see SessionCopies.load).
  abstract toLoad(): Promise<CustomizationsToLoad>;

  // The folders that what claude loads through args leads to, which it may then read without asking you.
  foldersToRead(): string[] {
    return [];
  }

  // The settings that turn off what claude would have by itself, given the skills installed in its
  // session from the + menu (installed; see SessionSkillsFolder.installed), each folder by the name
  // that claude lists the skill by beside another of that name:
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
      ...[...installed].filter(([, folder]) => this.givenSkills().includes(folder)).map(([name]) => [name, 'off']),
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
    return { customizationsOff: this.switches.customizationsOff(), skillFolders: this.skillFolders };
  }

  // Whether a claude that started with kept, or with nothing of a project, has the same as one that
  // starts with these.
  isSameAs(kept?: KeptCustomizations) {
    if (!kept || !this.switches.isSameAs(new ProjectSwitches(kept.customizationsOff))) return false;
    return this.skillFolders.join('\n') === kept.skillFolders.join('\n') && this.givesSameAs(kept);
  }

  // Whether the skill in folder is on in the project.
  isOn(folder: string) {
    return this.isIdOn(CustomizationIds.ofSkill(folder));
  }

  // Whether claude has a skill whose folder is called name from Floqix, as one in your list. It hasn't
  // where Claude Code finds one of that name by itself, as claude then has that one.
  gives(name: string) {
    return this.givenSkills().some((folder) => path.basename(folder) === name);
  }

  // The skills in your list that Floqix gives claude, each by its folder.
  protected abstract givenSkills(): string[];

  // Whether a claude that started with kept was given the same of what you've added, where the switches
  // and your list are the same.
  protected abstract givesSameAs(kept: KeptCustomizations): boolean;

  // Whether claude has a skill of yours, whose folder is called name, without Floqix giving it that.
  protected abstract hasSkill(name: string): boolean;

  // Whether claude has your MCP server called name without Floqix giving it that.
  protected abstract hasMcpServer(name: string): boolean;

  // Whether what has the ID id is on in the project.
  protected readonly isIdOn = (id: string) => this.switches.isOn(id);

  // The skills in your list whose folder is called name, each by its folder.
  protected inList(name: string) {
    return this.skillFolders.filter((folder) => CustomizationIds.ofSkill(folder) === CustomizationIds.ofSkill(name));
  }

  // The skills in your list that are on, each by its folder. Of two whose folders have the same name,
  // it's only the one that you added last.
  protected skillsOn() {
    const lastOfEach = new Map(this.skillFolders.map((folder) => [CustomizationIds.ofSkill(folder), folder]));
    return [...lastOfEach.values()].filter((folder) => this.isOn(folder));
  }
}
