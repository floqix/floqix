// What the Skills tab of a project's page says (see ProjectSkillsTab), in words. The tests run it in
// Node, which finds our files by their paths, with .ts.
import type { Host, SlashCommand } from '../../../../../lib/bridge.ts';
import { HostUpdateWords } from '../../../../../lib/hostUpdateWords.ts';
import type { ProjectSwitches } from '../../../../../lib/projectSwitches.ts';
import type { SwitchableCustomization } from './SwitchableCustomization.ts';

export class ProjectSkillsWords {
  // What turning something on does, said over the switches.
  static readonly WHAT_ON_DOES = "What's on is copied to the project's .floqix folder, and Claude has it in the project's sessions from your next message on.";

  // Why a claude.ai connector that's on has no copy, where another has how its copy is.
  static readonly CONNECTOR = "Comes from your claude.ai account, so it isn't copied.";

  // How many of the project's own skills it names, before it says how many more there are.
  private static readonly NAMED = 5;
  private static readonly LIST = new Intl.ListFormat('en', { type: 'conjunction' });

  // How many of those in list are on, as switches has them, such as "4 of 12 on". One that isn't
  // available is never on.
  static on(list: SwitchableCustomization[], switches: ProjectSwitches) {
    return `${list.filter(({ id, isAvailable }) => isAvailable && switches.isOn(id)).length} of ${list.length} on`;
  }

  // What the search looks through, such as "Search 12 skills, 3 MCP servers, and 2 plugins", by how
  // many there are of each.
  static search(skills: number, mcpServers: number, plugins: number) {
    const kinds = [ProjectSkillsWords.counted(skills, 'skill'), ProjectSkillsWords.counted(mcpServers, 'MCP server'), ProjectSkillsWords.counted(plugins, 'plugin')];
    return `Search ${ProjectSkillsWords.LIST.format(kinds.filter((words) => words !== ''))}`;
  }

  // The project's own skills (skills), which Claude has there whatever the switches say, or '' when
  // it has none. Those of a plugin that the project enables, whose names have the plugin's before a
  // colon, aren't in its folder, so they aren't named.
  static own(skills: SlashCommand[]) {
    const names = skills.map(({ name }) => name).filter((name) => !name.includes(':'));
    if (names.length === 0) return '';
    const { NAMED, LIST } = ProjectSkillsWords;
    const said = names.length > NAMED ? [...names.slice(0, NAMED - 1), `${names.length - NAMED + 1} more`] : names;
    return `Claude also has ${LIST.format(said)}, from the project's own .claude/skills.`;
  }

  // What's said over the switches in place of WHAT_ON_DOES while host's host server is from before
  // Claude there loaded copies, so what's on does nothing yet (see HostVersions.isBeforeCopies).
  static outdated(host: Host) {
    return HostUpdateWords.tooOld(host, 'give Claude your skills, MCP servers, and plugins');
  }

  // What comes of a change while the project's host, called name, is offline.
  static offline(name: string) {
    return `${name} is offline. What you turn on is copied once it's back.`;
  }

  private static counted(count: number, what: string) {
    if (count === 0) return '';
    return count === 1 ? `1 ${what}` : `${count} ${what}s`;
  }
}
