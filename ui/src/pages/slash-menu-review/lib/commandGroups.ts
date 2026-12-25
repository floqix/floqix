import { CommandMatch } from './commandMatch';
import type { DemoCommand } from './interfaces/DemoCommand';
import type { MenuEntry } from './interfaces/MenuEntry';

// Option B's menu: the commands that match what's typed (query), in sections, each under
// its heading. With nothing typed, those typed lately come first. Typed, the sections
// go by their best match, so the best command is always at the top.
export class CommandGroups {
  private static readonly GROUPS: { label: string; has: (command: DemoCommand) => boolean }[] = [
    { label: 'In this session', has: (command) => command.place === 'session' },
    { label: 'Your skills and the project’s', has: (command) => command.place === 'personal' || command.place === 'project' },
    { label: 'Plugins', has: (command) => command.kind === 'plugin' },
    { label: 'MCP prompts', has: (command) => command.kind === 'mcp' },
    { label: 'Claude Code', has: (command) => command.kind === 'builtin' },
    { label: 'On the Skills page, not installed', has: (command) => command.place === 'notInstalled' },
  ];

  static entriesOf(commands: DemoCommand[], recent: string[], query: string): MenuEntry[] {
    const matches = CommandMatch.entriesOf(commands, query);
    const groups = CommandGroups.GROUPS.map((group) => ({ label: group.label, entries: matches.filter((entry) => group.has(entry.command)) })).filter((group) => group.entries.length > 0);
    if (query) groups.sort((a, b) => Math.min(...a.entries.map((entry) => entry.tier)) - Math.min(...b.entries.map((entry) => entry.tier)));
    else {
      const lately = recent.flatMap((name) => matches.filter((entry) => entry.command.name === name)).map((entry) => ({ ...entry, key: `recent:${entry.key}` }));
      if (lately.length) groups.unshift({ label: 'Recently used', entries: lately });
    }
    return groups.flatMap((group): MenuEntry[] => [{ type: 'heading', key: `heading:${group.label}`, label: group.label }, ...group.entries]);
  }
}
