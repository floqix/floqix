import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server that comes with a plugin installed in Claude Code, which it still comes
// with once removed.
export class PluginMcpServerScope extends McpServerScope {
  readonly text = 'plugin';
  readonly whereClaudeHasIt = "Claude has it in your sessions, from a plugin installed in Claude Code, except in projects where you've turned that plugin off.";

  removalOutcome() {
    return `${super.removalOutcome()} It still comes with its plugin.`;
  }
}
