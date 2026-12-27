import { FailedSummary } from './failedSummary.ts';
import { IdleSummary } from './idleSummary.ts';
import { RunningSummary } from './runningSummary.ts';
import type { SummaryState } from './summaryState.ts';

// The states a chat's subagents, or its commands in the background, can be in as a whole
// (see SummaryState), one of each.
export class SummaryStates {
  static readonly RUNNING: SummaryState = new RunningSummary();
  static readonly FAILED: SummaryState = new FailedSummary();
  static readonly IDLE: SummaryState = new IdleSummary();

  // The state of those at work (atWork, how many are) and whether one failed (failed).
  static of(atWork: number, failed: boolean) {
    if (atWork > 0) return SummaryStates.RUNNING;
    return failed ? SummaryStates.FAILED : SummaryStates.IDLE;
  }
}
