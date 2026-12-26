import type { McpConfigScope, McpServerScope, McpServerStatus, McpTransport } from '../bridge.ts';
import type { McpTool } from './McpTool.ts';

// An MCP server Claude has in its sessions, as the Skills page lists it (see McpServers
// in src/components/skills-page/lib/claude-mcp/mcpServers.main.ts): its name, as Claude Code knows
// it; whether Claude Code connects to it (status), and why not, in claude's words
// (problem); where it comes from (scope), and what the page calls that (place): User
// scope, claude.ai, the plugin's name, or, for a system MCP server, Comes with Floqix;
// for one in Claude Code's own settings, which of them it's in (configScope), as claude
// mcp remove takes it; how Claude Code reaches it (transport) and what it runs (runs):
// the command it starts, or the URL it reaches; its tools; and, for a system MCP server,
// what it's for (description).
export interface McpServer {
  name: string;
  status: McpServerStatus;
  problem?: string;
  scope: McpServerScope;
  place: string;
  configScope?: McpConfigScope;
  transport: McpTransport;
  runs: string;
  tools: McpTool[];
  description?: string;
}
