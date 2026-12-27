import type { ClaudeControlRequest } from './ClaudeControlRequest.main.ts';
import type { JsonRpcMessage } from './JsonRpcMessage.main.ts';

// claude's request that the app hand an MCP message (message) to the MCP server it runs
// under the name server_name, and answer with what the server answers (see
// AppMcpServer in appMcpServer.main.ts): a control_request of subtype mcp_message,
// which claude makes for a server it was started with as an "sdk" one.
export interface McpMessageRequest extends ClaudeControlRequest {
  subtype: 'mcp_message';
  server_name?: string;
  message?: JsonRpcMessage;
}
