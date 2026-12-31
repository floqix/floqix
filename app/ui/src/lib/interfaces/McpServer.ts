import type { McpTool } from './McpTool.ts';

// An MCP server Claude has in every session, as the Skills page lists it (see ListedMcpServers
// in src/components/skills-page/lib/claude-mcp-servers/listedMcpServers.main.ts): its name, as
// Claude Code knows it; whether Claude Code connects to it (status), and why not, in claude's
// words (problem); where it comes from (scope), and what the page calls that (place): User
// scope, claude.ai, the plugin's name, or, for a system MCP server, Comes with Floqix; how
// Claude Code reaches it (transport) and what it runs (runs): the command it starts, or the
// URL it reaches; its tools; and, for a system MCP server, what it's for (description).
//
// status, as claude last said: connected; waiting for you to sign in (needs-sign-in);
// failed; still connecting when the app stopped waiting for it (connecting); or disabled
// in Claude Code's settings (disabled). Or, for one removed on the Skills page that Claude
// Code's settings now block, such as a claude.ai connector, removed (see RealClaudeMcpServers
// in skills-page/lib/claude-mcp-servers/real-claude-mcp-servers/). The page reads it
// as an McpServerStatus (see skills-page/lib/mcp-server-status/).
//
// scope: your own Claude Code settings, for every folder (user); your claude.ai account,
// as a connector (claude.ai); a plugin (plugin); your organization's managed settings
// (managed); somewhere else (other); or the app itself (system), whose servers, its system
// MCP servers, come with the app (see SystemMcpServers in
// skills-page/lib/systemMcpServers.main.ts). The page reads it as an McpServerScope (see
// skills-page/lib/mcp-server-words/mcp-server-scope/).
//
// transport: a program Claude Code starts on the local machine (stdio), a URL on the web
// (web), a connector on your claude.ai account (claude.ai), or the app itself, which
// answers claude's messages for it (app). The page reads it as an McpTransport (see
// skills-page/lib/mcp-server-words/mcp-transport/).
export interface McpServer {
  name: string;
  status: string;
  problem?: string;
  scope: string;
  place: string;
  transport: string;
  runs: string;
  tools: McpTool[];
  description?: string;
}
