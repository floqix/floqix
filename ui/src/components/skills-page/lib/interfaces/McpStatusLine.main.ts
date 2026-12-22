// A line claude prints on stdout, as McpStatusCheck reads it (see mcpStatusCheck.main.ts
// beside interfaces/): its answer to one of the app's control requests (type
// control_response), by the request's ID, with, for mcp_status, the MCP servers it has,
// each as claude reports it (see ClaudeMcpServer).
export interface McpStatusLine {
  type?: string;
  response?: {
    subtype?: string;
    request_id?: string;
    error?: string;
    response?: { mcpServers?: unknown };
  };
}
