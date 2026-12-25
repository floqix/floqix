import type { DemoCommand } from './interfaces/DemoCommand';
import type { MenuEntry } from './interfaces/MenuEntry';

// Which commands match what's typed after the slash (query), as Claude Code's own menu
// matches them: from the start of the name, or of a word in it, ignoring : - and _, so
// adddir finds add-dir and deploy finds a plugin's deploy-app, or an alias, so cost finds
// usage (tiers 0 and 1); and, failing those, anywhere in the name or the description
// (tier 2), which lists the command without picking it.
export class CommandMatch {
  private static readonly SEPARATORS = /[:\-_]/g;

  // The commands (commands) that match query, best first, then A to Z; all of them, in
  // their order, when query is empty.
  static entriesOf(commands: DemoCommand[], query: string): Extract<MenuEntry, { type: 'command' }>[] {
    const wanted = CommandMatch.plain(query);
    const entries = commands.flatMap((command) => {
      const found = CommandMatch.tierOf(command, wanted);
      return found ? [{ type: 'command' as const, key: command.name, command, ...found }] : [];
    });
    if (!wanted) return entries;
    return entries.sort((a, b) => a.tier - b.tier || a.command.name.localeCompare(b.command.name));
  }

  private static tierOf(command: DemoCommand, wanted: string): { tier: number; alias?: string } | undefined {
    if (!wanted) return { tier: 0 };
    if (CommandMatch.plain(command.name).startsWith(wanted)) return { tier: 0 };
    if (CommandMatch.wordStarts(command.name).some((rest) => CommandMatch.plain(rest).startsWith(wanted))) return { tier: 1 };
    const alias = command.aliases?.find((name) => CommandMatch.plain(name).startsWith(wanted));
    if (alias) return { tier: 1, alias };
    const anywhere = CommandMatch.plain(command.name).includes(wanted) || command.description.toLowerCase().includes(wanted);
    return anywhere ? { tier: 2 } : undefined;
  }

  // The name from each word in it on: for github:open-pr, open-pr and pr.
  private static wordStarts(name: string) {
    const starts: string[] = [];
    for (let index = 1; index < name.length; index++) {
      if (CommandMatch.SEPARATORS.test(name[index - 1])) starts.push(name.slice(index));
      CommandMatch.SEPARATORS.lastIndex = 0;
    }
    return starts;
  }

  private static plain(text: string) {
    return text.toLowerCase().replace(CommandMatch.SEPARATORS, '');
  }
}
