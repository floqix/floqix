// The configs of a project's MCP servers, each by the server's name, as its .mcp.json holds
// them (see McpJsonFile).
export interface McpServerConfigs {
  [name: string]: object;
}
