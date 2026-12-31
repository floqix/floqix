import { McpServerScope } from '@/components/skills-page/lib/mcp-server-words/mcp-server-scope/mcpServerScope';

// A system MCP server, which comes with the app and is in every session (see
// SystemMcpServers in systemMcpServers.main.ts).
export class SystemMcpServerScope extends McpServerScope {
  readonly text = 'system';
  readonly whereClaudeHasIt = 'Claude has it in every session, as it comes with Floqix.';
}
