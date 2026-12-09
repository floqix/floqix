import type { SubagentState } from '../../subagents.ts';

export interface SubagentSummary {
  working: number;
  state: SubagentState;
}
