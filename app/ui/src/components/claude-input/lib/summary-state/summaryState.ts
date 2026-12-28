import type { SummaryStateChoices } from './SummaryStateChoices.ts';

// The state of a chat's subagents, or of its commands in the background, as a whole, as the
// Claude Code extension for VS Code sums up its subagents in its agents pill: running while
// one works, or else failed when one failed earlier in the conversation, or else idle. A
// class for each, which SummaryStates has one of each of.
export abstract class SummaryState {
  // The value of choices for this state.
  abstract pick<T>(choices: SummaryStateChoices<T>): T;
}
