import type { SlashMatch } from '../../../../../../lib/interfaces/SlashMatch.ts';
import type { TypedCommand } from './TypedCommand.ts';

// What the text box's menu shows now (see SlashMenuState.view): the slash command being
// typed (token), if any, the commands that match it, the one picked, which Tab and Enter
// take, whether the menu is open, and whether it waits for the commands to be read
// (loading).
export interface SlashMenuView {
  token: TypedCommand | undefined;
  matches: SlashMatch[];
  picked: SlashMatch | undefined;
  open: boolean;
  loading: boolean;
}
