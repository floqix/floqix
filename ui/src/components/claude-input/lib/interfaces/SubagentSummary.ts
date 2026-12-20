import type { SubagentSummaryState } from '../../subagents.ts';

export interface SubagentSummary {
  working: number;
  state: SubagentSummaryState;
}
