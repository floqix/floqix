import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server that comes with a plugin installed in Claude Code, which it still comes
// with once removed.
export class PluginMcpServerScope extends McpServerScope {
  readonly text = 'plugin';
  readonly whereClaudeHasIt = 'Claude has it in every session, from a plugin installed in Claude Code.';

  removalOutcome() {
    return `${super.removalOutcome()} It still comes with its plugin.`;
  }
}
