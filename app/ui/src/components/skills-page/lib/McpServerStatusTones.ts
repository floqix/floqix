// The classes that colour what an MCP server's row on the Skills page says at its right,
// for each state the server can be in (see McpServerStatus and McpServerRow).
export interface McpServerStatusTones {
  connected: string;
  'needs-sign-in': string;
  failed: string;
  connecting: string;
  disabled: string;
  removed: string;
}
