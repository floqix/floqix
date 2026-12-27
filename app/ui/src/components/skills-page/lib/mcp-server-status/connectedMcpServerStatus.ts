import type { McpServer } from '@/lib/bridge';
import { McpServerStatus } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatus';

// An MCP server Claude Code is connected to.
export class ConnectedMcpServerStatus extends McpServerStatus {
  readonly text = 'connected';
  readonly tone = 'text-passive';
  readonly offersCheckAgain = false;

  label(server: McpServer) {
    return McpServerStatus.toolCount(server.tools.length);
  }

  meaning(server: McpServer) {
    return `Connected, with ${McpServerStatus.toolCount(server.tools.length)}.`;
  }
}
