import type { Subagent } from '../../../../lib/interfaces/Subagent.ts';

// A subagent in the map, with the subagents it started (children), in order.
export interface AgentNode {
  subagent: Subagent;
  children: AgentNode[];
}
