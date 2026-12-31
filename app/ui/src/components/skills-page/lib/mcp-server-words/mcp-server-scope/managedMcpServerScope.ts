import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server in your organization's managed settings, where it stays once removed.
export class ManagedMcpServerScope extends McpServerScope {
  readonly text = 'managed';
  readonly whereClaudeHasIt = "Claude has it in every session, as it's in your organization's managed settings.";

  removalOutcome() {
    return `${super.removalOutcome()} It stays in your organization's managed settings.`;
  }
}
