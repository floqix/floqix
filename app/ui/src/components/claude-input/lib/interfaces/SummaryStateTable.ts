// A value for each state a chat's subagents, or its commands in the background, can be in
// as a whole (see SubagentSummary and CommandsSummary), such as what its pill says when
// you point at it or the colour of the pill's dot.
export interface SummaryStateTable<Value> {
  running: Value;
  failed: Value;
  idle: Value;
}
