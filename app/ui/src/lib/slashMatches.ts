import type { SlashCommand } from './bridge.ts';
import type { SlashMatch } from './interfaces/SlashMatch.ts';

// Which slash commands match what's typed after the slash, for the text box's menu (see
// SlashMenu) and a task's skill menu (see SkillMenu), as Claude Code's own menu matches
// them: from the start of the name, or of a word in it, ignoring : - and _, so adddir finds
// add-dir and deploy finds a plugin's deploy-app, or of an alias, so cost finds usage;
// and, failing those, anywhere in the name or the description, which lists the command
// without picking it.
export class SlashMatches {
  private static readonly SEPARATOR = /[:_-]/;
  private static readonly SEPARATORS = /[:_-]/g;

  // The commands that match query, best first, then A to Z; all of them, in claude's
  // order, when query is empty.
  static of(commands: SlashCommand[], query: string): SlashMatch[] {
    const wanted = SlashMatches.plain(query);
    const matches = commands.flatMap((command) => {
      const match = SlashMatches.matchOf(command, wanted);
      return match ? [match] : [];
    });
    if (!wanted) return matches;
    return matches.sort((a, b) => a.tier - b.tier || a.command.name.localeCompare(b.command.name));
  }

  // The match to pick as the menu opens or changes (matches): the first, unless it only
  // matches somewhere inside, as after a typo, where Enter then sends what you typed.
  static picked(matches: SlashMatch[], query: string) {
    const first = matches[0];
    return first && (query === '' || first.tier < 2) ? first : undefined;
  }

  private static matchOf(command: SlashCommand, wanted: string): SlashMatch | undefined {
    if (!wanted || SlashMatches.plain(command.name).startsWith(wanted)) return { command, tier: 0 };
    if (SlashMatches.wordStarts(command.name).some((rest) => SlashMatches.plain(rest).startsWith(wanted))) return { command, tier: 1 };
    const alias = command.aliases.find((name) => SlashMatches.plain(name).startsWith(wanted));
    if (alias) return { command, tier: 1, alias };
    const inside = SlashMatches.plain(command.name).includes(wanted) || command.description.toLowerCase().includes(wanted);
    return inside ? { command, tier: 2 } : undefined;
  }

  // The name from each word in it on: for github:open-pr, open-pr and pr.
  private static wordStarts(name: string) {
    return name
      .split('')
      .flatMap((_, index) => (index > 0 && SlashMatches.SEPARATOR.test(name[index - 1]) ? [name.slice(index)] : []));
  }

  private static plain(text: string) {
    return text.toLowerCase().replace(SlashMatches.SEPARATORS, '');
  }
}
