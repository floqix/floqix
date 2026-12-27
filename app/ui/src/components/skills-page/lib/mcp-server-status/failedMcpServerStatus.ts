import type { McpServer } from '@/lib/bridge';
import { McpServerStatus } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatus';

// An MCP server Claude Code couldn't connect to, with why, when claude said.
export class FailedMcpServerStatus extends McpServerStatus {
  readonly text = 'failed';
  readonly tone = 'font-medium text-destructive';
  readonly offersCheckAgain = true;

  label() {
    return 'Failed';
  }

  meaning(server: McpServer) {
    return `Claude Code couldn't connect to it${server.problem ? `: ${server.problem}` : '.'}`;
  }
}
