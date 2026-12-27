// The MCP servers an MCP config gives claude (--mcp-config), as its mcpServers has them, for
// the tests of asking claude which servers it has (see mcpStatusCheck.main.test.ts): the
// program that starts each, and its arguments, by the server's name.
export interface McpConfigServers {
  [name: string]: { command: string; args: string[] };
}
