import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server that is a connector on your claude.ai account, where it stays once
// removed.
export class ClaudeAiMcpServerScope extends McpServerScope {
  readonly text = 'claude.ai';
  readonly whereClaudeHasIt = "Claude has it in your sessions, as a connector on your claude.ai account, except in projects where you've turned it off.";

  removalOutcome() {
    return `${super.removalOutcome()} It stays a connector on your claude.ai account, which you can remove on claude.ai.`;
  }
}
