import { McpTransport } from '@/components/skills-page/lib/mcp-server-words/mcp-transport/mcpTransport';

// An MCP server that is a connector on your claude.ai account.
export class ClaudeAiMcpTransport extends McpTransport {
  readonly text = 'claude.ai';
  readonly howItRuns = 'claude.ai runs it, and Claude Code reaches it through your account, at:';
  readonly showsWhatRuns = true;
}
