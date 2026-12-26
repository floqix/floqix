// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers that come with the app, its system MCP servers, which every
// chat's claude starts with (see TabClaude in claude-input's
// lib/tab-claude/tabClaude.main.ts), as the Skills page lists them. For now there's one,
// floqix, which gives Claude the tools to report what it made in the chat and to list your
// sessions, and once you've written down a task, those for the tasks (see AppMcpServer in
// src/lib/app-mcp-server/appMcpServer.main.ts).
import type { McpServer } from '../../../lib/bridge.ts';
import { AppMcpServer } from '../../../lib/app-mcp-server/appMcpServer.main.ts';

export class SystemMcpServers {
  // What the Skills page calls where a system MCP server is, under its name in its
  // details, as for a system skill.
  private static readonly PLACE = 'Comes with Floqix';

  // The system MCP servers, A to Z: each always there, as the app answers it itself, with
  // what it's for and what its tools do.
  static list(): McpServer[] {
    return [
      {
        name: AppMcpServer.NAME,
        status: 'connected',
        scope: 'system',
        place: SystemMcpServers.PLACE,
        transport: 'app',
        runs: '',
        tools: AppMcpServer.TOOLS,
        description: AppMcpServer.DESCRIPTION,
      },
    ];
  }
}
