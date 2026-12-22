import type { McpServer, McpTool } from '@/lib/bridge';

// The pretend MCP servers every demo starts with, as the MCP servers tab lists them (see
// McpServer), A to Z: two connectors on a claude.ai account, one waiting for you to sign
// in; two servers in Claude Code's settings, one of which can't connect; one in the home
// folder's .mcp.json; and, apart from them, the one that comes with Floqix, which can't be
// removed. None of them is anyone's real setup.
export class DemoServers {
  static readonly YOURS: McpServer[] = [
    {
      name: 'claude.ai Gmail',
      status: 'needs-sign-in',
      scope: 'claude.ai',
      place: 'claude.ai',
      transport: 'claude.ai',
      runs: 'https://gmailmcp.googleapis.com/mcp/v1',
      tools: [],
    },
    {
      name: 'claude.ai Google Drive',
      status: 'connected',
      scope: 'claude.ai',
      place: 'claude.ai',
      transport: 'claude.ai',
      runs: 'https://drivemcp.googleapis.com/mcp/v1',
      tools: DemoServers.tools(['search_files', 'read_file_content', 'get_file_metadata', 'list_recent_files', 'create_file', 'copy_file']),
    },
    {
      name: 'github',
      status: 'connected',
      scope: 'personal',
      place: 'Personal',
      transport: 'web',
      runs: 'https://api.githubcopilot.com/mcp/',
      tools: DemoServers.tools(['create_issue', 'get_issue', 'list_issues', 'create_pull_request', 'get_pull_request', 'list_pull_requests', 'search_code', 'get_file_contents']),
    },
    {
      name: 'notes-db',
      status: 'failed',
      problem: 'Connection closed',
      scope: 'personal',
      place: 'Personal',
      transport: 'stdio',
      runs: 'node tools/notes-db.js',
      tools: [],
    },
    {
      name: 'playwright',
      status: 'connected',
      scope: 'project',
      place: 'Your home folder',
      transport: 'stdio',
      runs: 'npx @playwright/mcp@latest',
      tools: DemoServers.tools(['browser_navigate', 'browser_click', 'browser_type', 'browser_snapshot', 'browser_take_screenshot']),
    },
  ];

  // Floqix's own MCP server, as the page lists it among the system MCP servers.
  static readonly SYSTEM: McpServer = {
    name: 'floqix',
    status: 'connected',
    scope: 'system',
    place: 'Comes with Floqix',
    transport: 'app',
    runs: '',
    tools: [
      {
        name: 'report_artifact',
        description: 'Shows the user something you made in this session, in the side panel beside the chat: a git commit you made, or a pull request you opened.',
      },
    ],
    description: "Lets Claude show you what it made in a chat, each commit it makes and each pull request it opens, in the chat's side panel.",
  };

  // A server's tools, by name, as claude names them without saying what each does.
  private static tools(names: string[]): McpTool[] {
    return names.map((name) => ({ name }));
  }
}
