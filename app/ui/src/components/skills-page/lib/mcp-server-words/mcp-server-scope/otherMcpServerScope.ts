import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// An MCP server from somewhere else, from a scope of Claude Code's that the page doesn't
// know.
export class OtherMcpServerScope extends McpServerScope {
  readonly text = 'other';
  readonly whereClaudeHasIt = 'Claude Code has it in every session.';
}
