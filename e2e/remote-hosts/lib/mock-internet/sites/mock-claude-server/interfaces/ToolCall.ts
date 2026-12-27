// A tool that the model has claude use, by its name in Claude Code, such as Write, and what with (see
// ModelReplies.useTools).
export interface ToolCall {
  name: string;
  input: object;
}
