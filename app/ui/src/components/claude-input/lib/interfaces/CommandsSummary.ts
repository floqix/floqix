import type { SummaryState } from '../summary-state/summaryState.ts';

// How many of a chat's commands in the background are running, and their state as a
// whole (see BackgroundCommands.summary).
export interface CommandsSummary {
  running: number;
  state: SummaryState;
}
