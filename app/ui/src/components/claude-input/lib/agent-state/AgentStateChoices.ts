// A value for each state a subagent can be in (see AgentState.pick), such as the colour of
// its dot for each.
export interface AgentStateChoices<T> {
  working: T;
  finished: T;
  failed: T;
  stopped: T;
}
