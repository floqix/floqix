import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server that is a connector on your claude.ai account, where it stays once
// removed.
export class ClaudeAiMcpServerScope extends McpServerScope {
  readonly text = 'claude.ai';
  readonly whereClaudeHasIt = 'Claude has it in every session, as a connector on your claude.ai account.';

  removalOutcome() {
    return `${super.removalOutcome()} It stays a connector on your claude.ai account, which you can remove on claude.ai.`;
  }
}
