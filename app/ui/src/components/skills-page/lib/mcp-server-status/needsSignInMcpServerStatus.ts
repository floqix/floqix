import type { McpServer } from '@/lib/bridge';
import { McpServerStatus } from '@/components/skills-page/lib/mcp-server-status/mcpServerStatus';

// An MCP server that waits for you to sign in: on claude.ai for a connector there, or
// else through /mcp in Claude Code.
export class NeedsSignInMcpServerStatus extends McpServerStatus {
  readonly text = 'needs-sign-in';
  readonly tone = 'font-medium text-warning';
  readonly offersCheckAgain = true;

  label() {
    return 'Needs sign-in';
  }

  meaning(server: McpServer) {
    if (server.scope === 'claude.ai') {
      return "It's waiting for you to sign in to it on claude.ai, where it's a connector on your account. Claude can use its tools once you have.";
    }
    return "It's waiting for you to sign in. Run /mcp in Claude Code, in a terminal, to sign in, and Claude can use its tools.";
  }
}
