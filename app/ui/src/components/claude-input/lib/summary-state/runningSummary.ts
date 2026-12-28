import type { SummaryStateChoices } from './SummaryStateChoices.ts';
import { SummaryState } from './summaryState.ts';

// A chat's subagents, or its commands in the background, as a whole (see SummaryState): One of them is at work.
export class RunningSummary extends SummaryState {
  pick<T>(choices: SummaryStateChoices<T>) {
    return choices.running;
  }
}
