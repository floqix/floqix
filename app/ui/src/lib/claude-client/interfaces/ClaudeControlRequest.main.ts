// A request claude makes of the app, in a control_request (see StreamMessage), by its kind
// (subtype): one to use a tool (see ToolPermissionAsk), or to hand a message to an MCP server
// that the app runs (see McpMessageRequest), each an interface that extends this one with the
// fields it has. What reads one checks its kind first.
export interface ClaudeControlRequest {
  subtype?: string;
}
