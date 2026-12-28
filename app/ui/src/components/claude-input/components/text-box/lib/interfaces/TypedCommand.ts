// A slash command being typed in the text box (see SlashToken in slashToken.ts): where it
// starts and ends in the text, its slash included (start, end), all that's typed after the
// slash (query), and whether it starts the message (first), where Claude Code runs it.
export interface TypedCommand {
  start: number;
  end: number;
  query: string;
  first: boolean;
}
