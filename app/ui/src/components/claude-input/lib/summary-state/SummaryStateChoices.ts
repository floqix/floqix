// A value for each state a chat's subagents, or its commands in the background, can be in as
// a whole (see SummaryState.pick), such as what their pill says for each.
export interface SummaryStateChoices<T> {
  running: T;
  failed: T;
  idle: T;
}
