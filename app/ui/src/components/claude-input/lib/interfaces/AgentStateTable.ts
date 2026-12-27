// A value for each state a subagent can be in (see AgentState in subagents.ts), such as
// the words for it or the colour of its dot.
export interface AgentStateTable<Value> {
  working: Value;
  finished: Value;
  failed: Value;
  stopped: Value;
}
