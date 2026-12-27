import { McpServerStatus } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatus';

// An MCP server disabled in Claude Code's settings.
export class DisabledMcpServerStatus extends McpServerStatus {
  readonly text = 'disabled';
  readonly tone = 'text-passive';
  readonly offersCheckAgain = false;

  label() {
    return 'Disabled';
  }

  meaning() {
    return "It's disabled in Claude Code's settings, so Claude doesn't have it.";
  }
}
