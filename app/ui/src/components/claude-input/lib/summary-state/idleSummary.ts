import type { SummaryStateChoices } from './SummaryStateChoices.ts';
import { SummaryState } from './summaryState.ts';

// A chat's subagents, or its commands in the background, as a whole (see SummaryState): None is at work, and none failed.
export class IdleSummary extends SummaryState {
  pick<T>(choices: SummaryStateChoices<T>) {
    return choices.idle;
  }
}
