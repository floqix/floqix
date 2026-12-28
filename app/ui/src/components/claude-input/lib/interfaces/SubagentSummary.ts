import type { SummaryState } from '../summary-state/summaryState.ts';

// How many of a chat's subagents are at work, and their state as a whole (see
// Subagents.summary).
export interface SubagentSummary {
  working: number;
  state: SummaryState;
}
