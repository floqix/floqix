import { McpServerScope } from '@/components/skills-page/lib/mcp-server-scope/mcpServerScope';

// An MCP server in your Claude Code settings for your home folder alone.
export class LocalMcpServerScope extends McpServerScope {
  readonly text = 'local';
  readonly whereClaudeHasIt = 'Claude has it in sessions in your home folder, as your Claude Code settings have it for that folder alone.';
}
