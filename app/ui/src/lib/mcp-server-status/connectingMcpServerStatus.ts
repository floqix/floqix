import { McpServerStatus } from '@/lib/mcp-server-status/mcpServerStatus';

// An MCP server Claude Code was still connecting to when the app stopped waiting.
export class ConnectingMcpServerStatus extends McpServerStatus {
  readonly text = 'connecting';
  readonly tone = 'text-passive';
  readonly offersCheckAgain = true;

  label() {
    return 'Connecting…';
  }

  meaning() {
    return 'Claude Code was still connecting to it when Floqix stopped waiting.';
  }
}
