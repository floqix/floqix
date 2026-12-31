import type { McpServer } from '@/lib/bridge';
import { McpServerStatus } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatus';

// An MCP server removed on the Skills page, which Claude Code's settings now block (see
// RealClaudeMcpServers in lib/claude-mcp-servers/real-claude-mcp-servers/).
export class RemovedMcpServerStatus extends McpServerStatus {
  readonly text = 'removed';
  readonly tone = 'text-passive';
  readonly offersCheckAgain = false;

  label() {
    return 'Removed';
  }

  meaning(server: McpServer) {
    if (server.scope === 'claude.ai') {
      return "Removed. Your Claude Code settings block it, so Claude doesn't have it in any session, in Floqix or in a terminal. It's still a connector on your claude.ai account, and Put back has Claude Code load it again.";
    }
    return "Removed. Your Claude Code settings block it, so Claude doesn't have it in any session, in Floqix or in a terminal. Put back has Claude Code load it again.";
  }
}
