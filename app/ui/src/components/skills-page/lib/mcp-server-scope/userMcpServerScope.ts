import { McpServerScope } from '@/components/skills-page/lib/mcp-server-scope/mcpServerScope';

// An MCP server in your own Claude Code settings, for every folder.
export class UserMcpServerScope extends McpServerScope {
  readonly text = 'user';
  readonly whereClaudeHasIt = "Claude has it in every session, as it's in your Claude Code settings.";
}
