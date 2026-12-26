// A tool an MCP server gives Claude, as the Skills page lists it under the server: its
// name, and what it does (description), when the app knows, as for a tool of its own
// (see McpServer). claude doesn't say what another server's tools do.
export interface McpTool {
  name: string;
  description?: string;
}
