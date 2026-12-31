// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the mock of ClaudeMcpServers, with the MCP servers that the mock claude has (see
// --mock-claude in SkillsPage.main.ts), so the Skills page's MCP servers can be tried and
// checked at no cost, as each chat works with a mock claude (see MockClaudeCli in
// src/lib/claude-cli/mock-claude-cli/mockClaudeCli.main.ts). Its answer is as claude gives
// one (see ReportedMcpServers in reportedMcpServers.main.ts), with a server in each state and of
// each kind: one on the web, connected, one waiting for you to sign in, a program that
// failed, and a connector on your claude.ai account; and one set for your home folder
// alone, which the page leaves out (see ListedMcpServers). They're few enough that the system MCP
// servers still show under them, unfolded, in an 800 by 600 window, as the e2e tests have
// it.
//
// Its servers can be removed and put back as Claude Code's can (see RealClaudeMcpServers), in
// the mock alone, for the app's run, touching no settings: one in its settings is gone,
// and its connector is blocked, to put back. The app makes one for its run.
import type { McpServerCopy } from '../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import type { McpServer, McpServerChange } from '../../../../lib/bridge.ts';
import { ClaudeMcpServers } from './claudeMcpServers.main.ts';
import type { ClaudeMcpServer } from '../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import type { McpStatusAnswer } from './McpStatusAnswer.main.ts';

export class MockClaudeMcpServers extends ClaudeMcpServers {
  // The mock's servers, as claude reports each.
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
    {
      name: 'dotfiles',
      status: 'connected',
      scope: 'local',
      config: { type: 'stdio', command: 'node', args: ['tools/dotfiles.js'] },
    },
  ];

  // The names of the servers taken out of the mock's settings, and of those it blocks.
  private readonly gone = new Set<string>();
  private readonly blocked = new Set<string>();

  // Removes server, as RealClaudeMcpServers does: out of the mock's settings, for one in
  // them, or else blocked, to put back. One that comes with Floqix isn't removed.
  async remove(server: McpServer): Promise<McpServerChange> {
    if (server.scope === 'system') return { problem: "It comes with Floqix, so it can't be removed." };
    (server.scope === 'user' ? this.gone : this.blocked).add(server.name);
    return {};
  }

  // Has the mock stop blocking the server named name.
  putBack(name: string): McpServerChange {
    this.blocked.delete(name);
    return {};
  }

  // What the mock answers when asked which servers it has, as claude answers: all its
  // servers but those removed.
  protected async ask(): Promise<McpStatusAnswer> {
    const servers = MockClaudeMcpServers.SERVERS.filter((server) => !this.gone.has(server.name) && !this.blocked.has(server.name));
    return { settled: true, servers };
  }

  protected blockedNames() {
    return [...this.blocked];
  }

  protected inYourSettings(): McpServerCopy[] {
    return MockClaudeMcpServers.SERVERS.filter(({ name, scope }) => scope === 'user' && !this.gone.has(name)).map(({ name, config }) => ({ name, config: { ...config } }));
  }
}
