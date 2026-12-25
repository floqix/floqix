import type { ToolStep, Step } from '../../../../../../lib/bridge.ts';

// A subagent's call, which the steps it takes join as they come (see TurnItems.of).
export interface AgentItem {
  kind: 'agent';
  key: string;
  step: ToolStep;
  steps: Step[];
}
