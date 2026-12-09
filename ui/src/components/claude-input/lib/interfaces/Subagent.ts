import type { AgentCall, AgentState } from '../../subagents.ts';
import type { Step } from '../../../../lib/bridge.ts';

// A subagent a chat has started: the call that started it, the steps it took (those
// whose parent is the call), the subagent that started it, when one did (parent: its
// call's ID), whether it's of the turn under way (live), and its state.
export interface Subagent {
  call: AgentCall;
  steps: Step[];
  parent: string | null;
  live: boolean;
  state: AgentState;
}
