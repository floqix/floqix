// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers that the stand-in for claude has (see --mock-claude in
// SkillsPage.main.ts), so the Skills page's MCP servers can be tried and checked at no
// cost, as each chat works with a stand-in for claude (see MockClaudeCli in claude-input's
// lib/tab-claude/mock-claude-cli/mockClaudeCli.main.ts). Its answer is as claude gives
// one (see McpStatusCheck in mcpStatusCheck.main.ts), with a server in each state and of
// each kind: one on the web, connected, one waiting for you to sign in, a program that
// failed, and a connector on your claude.ai account. They're few enough that the system
// MCP servers still show under them, unfolded, in an 800 by 600 window, as the e2e tests
// have it.
//
// Its servers can be removed and put back as Claude Code's can (see McpServerRemoval), in
// the stand-in alone, for the app's run, touching no settings: one in its settings is gone,
// and its connector is blocked, to put back. The app makes one for its run.
import type { McpServer, McpServerChange } from '../../../lib/bridge.ts';
import type { ClaudeMcpServer } from './interfaces/ClaudeMcpServer.main.ts';
import type { McpStatusAnswer } from './mcpStatusCheck.main.ts';

export class MockMcpServers {
  // The stand-in's servers, as claude reports each.
  private static readonly SERVERS: (ClaudeMcpServer & { name: string })[] = [
    {
      name: 'github',
      status: 'connected',
      scope: 'user',
      config: { type: 'http', url: 'https://api.githubcopilot.com/mcp/' },
      tools: ['create_issue', 'get_issue', 'list_issues', 'create_pull_request', 'get_pull_request', 'list_pull_requests', 'search_code', 'get_file_contents'].map((name) => ({ name })),
    },
    {
      name: 'sentry',
      status: 'needs-auth',
      scope: 'user',
      config: { type: 'http', url: 'https://mcp.sentry.dev/mcp' },
    },
    {
      name: 'notes-db',
      status: 'failed',
      error: 'Connection closed',
      scope: 'user',
      config: { type: 'stdio', command: 'node', args: ['tools/notes-db.js'] },
    },
    {
      name: 'claude.ai Linear',
      status: 'connected',
      scope: 'claudeai',
      config: { type: 'claudeai-proxy', url: 'https://mcp.linear.app/mcp' },
      tools: ['list_issues', 'get_issue', 'create_issue', 'update_issue'].map((name) => ({ name })),
    },
  ];

  // The names of the servers taken out of the stand-in's settings, and of those it blocks.
  private readonly gone = new Set<string>();
  private readonly blocked = new Set<string>();

  // What the stand-in answers when asked which servers it has, as claude answers: all its
  // servers but those removed.
  answer(): McpStatusAnswer {
    const servers = MockMcpServers.SERVERS.filter((server) => !this.gone.has(server.name) && !this.blocked.has(server.name));
    return { kind: 'answered', settled: true, servers };
  }

  // Removes server, as McpServerRemoval does: out of the stand-in's settings, for one in
  // them, or else blocked, to put back. One that comes with Floqix isn't removed.
  remove(server: McpServer): McpServerChange {
    if (server.scope === 'system') return { problem: "It comes with Floqix, so it can't be removed." };
    (server.configScope ? this.gone : this.blocked).add(server.name);
    return {};
  }

  // Has the stand-in stop blocking the server named name.
  putBack(name: string): McpServerChange {
    this.blocked.delete(name);
    return {};
  }

  // The names of the servers the stand-in blocks.
  removed() {
    return [...this.blocked];
  }
}
