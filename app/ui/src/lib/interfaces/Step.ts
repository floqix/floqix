// A step Claude takes on the way to an answer (see claudeSteps.main.ts), by its kind
// (type): 'text' for what it wrote between its tool calls (TextStep), 'thinking' for the
// summary of its thinking (ThinkingStep), and 'tool' for a tool call (ToolStep), each an
// interface of its own that extends this one. A step a subagent took has parent, the ID
// of the call that started the subagent. StepKinds (in src/lib/) tells the kinds apart.
export interface Step {
  id: string;
  type: string;
  parent?: string;
}
