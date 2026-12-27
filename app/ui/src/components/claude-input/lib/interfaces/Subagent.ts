import type { Step, ToolStep } from '../../../../lib/bridge.ts';
import type { AgentState } from '../agent-state/agentState.ts';

// A subagent a chat has started: the call that started it (see Subagents.isAgentCall), the
// steps it took (those whose parent is the call), the subagent that started it, when one
// did (parent: its call's ID), whether it's of the turn under way (live), and its state.
export interface Subagent {
  call: ToolStep;
  steps: Step[];
  parent?: string;
  live: boolean;
  state: AgentState;
}
