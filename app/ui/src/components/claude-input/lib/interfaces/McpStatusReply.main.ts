// claude's answer to mcp_status, a request for the MCP servers it has (see
// CustomizationsLookup), with the field the app reads: the servers, each as claude reports
// it (mcpServers; see ClaudeMcpServer), read with care, as nothing promises their shape.
export interface McpStatusReply {
  mcpServers?: unknown;
}
