import { McpServerScope } from '@/components/skills-page/lib/mcp-server-scope/mcpServerScope';

// An MCP server in your home folder's .mcp.json.
export class ProjectMcpServerScope extends McpServerScope {
  readonly text = 'project';
  readonly whereClaudeHasIt = 'Claude has it in sessions in your home folder, from its .mcp.json.';
}
