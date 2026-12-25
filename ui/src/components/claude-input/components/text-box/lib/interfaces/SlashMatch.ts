import type { SlashCommand } from '../../../../../../lib/bridge.ts';

// A command that matches what's typed after the slash (see SlashMatches): how well (tier):
// 0 from the start of its name, 1 from the start of a word in it or of an alias, 2 only
// somewhere in its name or description; and the alias it matched, if it matched one.
export interface SlashMatch {
  command: SlashCommand;
  tier: number;
  alias?: string;
}
