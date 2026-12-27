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
//
// status, as claude last said: connected; waiting for you to sign in (needs-sign-in);
// failed; still connecting when the app stopped waiting for it (connecting); or disabled
// in Claude Code's settings (disabled). Or, for one removed on the Skills page that Claude
// Code's settings now block, such as a claude.ai connector, removed (see McpServerRemoval
// in skills-page/lib/claude-mcp/real-claude-mcp/mcp-server-removal/). The page reads it
// as an McpServerStatus (see skills-page/lib/mcp-server-status/).
//
// scope, which says where Claude has it: Claude Code's user, local or project scope (see
// configScope); your claude.ai account, as a connector (claude.ai); a plugin (plugin);
// your organization's managed settings (managed); somewhere else (other); or the app
// itself (system), whose servers, its system MCP servers, come with the app and are in
// every session (see SystemMcpServers in skills-page/lib/systemMcpServers.main.ts). The
// page reads it as an McpServerScope (see skills-page/lib/mcp-server-scope/).
//
// configScope, as claude mcp remove takes it (its --scope): your own, for every folder
// (user); yours for one folder (local); or that folder's .mcp.json (project).
//
// transport: a program Claude Code starts on the local machine (stdio), a URL on the web
// (web), a connector on your claude.ai account (claude.ai), or the app itself, which
// answers claude's messages for it (app). The page reads it as an McpTransport (see
// skills-page/lib/mcp-transport/).
export interface McpServer {
  name: string;
  status: string;
  problem?: string;
  scope: string;
  place: string;
  configScope?: string;
  transport: string;
  runs: string;
  tools: McpTool[];
  description?: string;
}
