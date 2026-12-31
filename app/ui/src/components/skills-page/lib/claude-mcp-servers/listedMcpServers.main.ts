// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers Claude has in every session, as the Skills page lists them
// (see McpServer in src/lib/bridge.ts), from what claude reported when the app asked it
// (see ReportedMcpServers in reportedMcpServers.main.ts): each server's name, whether Claude Code
// connects to it, where it comes from, what it runs and its tools, in the page's words,
// A to Z; or, when claude couldn't say, why not. As the user asked, a server set for one
// folder, rather than for every folder, is left out. And the servers removed on the page
// that Claude Code's settings now block, which claude doesn't report, by their names.
import type { McpCheck, McpServer } from '../../../../lib/bridge.ts';
import type { ClaudeMcpServer } from '../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import { McpServerConfig } from '../../../../lib/mcpServerConfig.main.ts';
import type { McpStatusAnswer } from './McpStatusAnswer.main.ts';

// Where a server comes from, in the page's words (see ListedMcpServers.SCOPES).
type Source = { scope: string; place: string };

export class ListedMcpServers {
  // Claude Code's states for a server, by what the page calls each: connected; waiting
  // for you to sign in; failed; still connecting; or disabled.
  private static readonly STATUSES = new Map([
    ['connected', 'connected'],
    ['needs-auth', 'needs-sign-in'],
    ['failed', 'failed'],
    ['pending', 'connecting'],
    ['disabled', 'disabled'],
  ]);

  // Claude Code's scopes, which say where a server comes from, by what the page calls
  // each and where it says the server is: your own settings, for every folder (user); your
  // claude.ai account; a plugin; or your organization's managed settings.
  private static readonly SCOPES = new Map<string, Source>([
    ['user', { scope: 'user', place: 'User scope' }],
    ['claudeai', { scope: 'claude.ai', place: 'claude.ai' }],
    ['plugin', { scope: 'plugin', place: 'A plugin' }],
    ['enterprise', { scope: 'managed', place: 'Managed by your organization' }],
    ['managed', { scope: 'managed', place: 'Managed by your organization' }],
  ]);

  // Claude Code's scopes for a server set for one folder: in your settings for that folder
  // (local), or in the folder's .mcp.json, which the folders inside it have too (project).
  // claude reports your home folder's, as it's asked there (see RealClaudeMcpServers).
  private static readonly ONE_FOLDER_SCOPES = new Set<unknown>(['local', 'project']);

  // Where a server comes from when Claude Code names a scope the page doesn't know.
  private static readonly OTHER: Source = { scope: 'other', place: 'Claude Code' };

  // How a claude.ai connector's name starts, as Claude Code names each.
  private static readonly CONNECTOR = 'claude.ai ';

  // Claude Code's kinds of server, by how the page says claude reaches each: a program it
  // starts; a URL on the web, over HTTP, server-sent events or a WebSocket; a
  // connector on your claude.ai account; or the app that started claude, as the Agent
  // SDK runs an app's own tools.
  private static readonly TRANSPORTS = new Map([
    ['stdio', 'stdio'],
    ['http', 'web'],
    ['sse', 'web'],
    ['ws', 'web'],
    ['claudeai-proxy', 'claude.ai'],
    ['sdk', 'app'],
  ]);

  // The longest claude's reason for a failed server may be, in characters: the rest is
  // cut, as it can be a whole error log.
  private static readonly PROBLEM_MAX = 500;

  // Whether the server called name is a claude.ai connector.
  static isConnector(name: string) {
    return name.startsWith(ListedMcpServers.CONNECTOR);
  }

  // What a check came to (answer; see McpStatusAnswer), for the page: the servers claude
  // named, or why it couldn't say, in a sentence.
  static checked(answer: McpStatusAnswer): McpCheck {
    const { problem } = answer;
    if (!problem) return { servers: ListedMcpServers.fromReport(answer.servers) };
    if (problem.late) return { problem: "Claude Code didn't say which MCP servers it has in time." };
    if (problem.error?.code === 'ENOENT') {
      return { problem: "Claude Code isn't installed, so Floqix can't ask it for its MCP servers." };
    }
    if (problem.error) return { problem: `Claude Code couldn't start: ${problem.error.message}` };
    const said = problem.stderr?.trim();
    return { problem: `Claude Code exited before it said which MCP servers it has${said ? `: ${said}` : `, with code ${String(problem.code)}.`}` };
  }

  // The servers claude reported (report), each as the page lists it, by name. One set for
  // one folder is left out (see ONE_FOLDER_SCOPES), and so is a report with no name.
  static fromReport(report: ClaudeMcpServer[]): McpServer[] {
    return report
      .filter((server) => !ListedMcpServers.ONE_FOLDER_SCOPES.has(server.scope))
      .map(ListedMcpServers.serverOf)
      .filter((server) => server !== undefined)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // The servers removed on the page that Claude Code's settings now block, by their names
  // (names), A to Z, as the page lists them under your servers: removed, and, as claude
  // doesn't report them, with nothing known of them but whether each is a claude.ai
  // connector, by its name. How one runs isn't known, and the page doesn't say.
  static removed(names: string[]): McpServer[] {
    return [...names]
      .sort((a, b) => a.localeCompare(b))
      .map((name): McpServer => {
        const connector = ListedMcpServers.isConnector(name);
        return {
          name,
          status: 'removed',
          scope: connector ? 'claude.ai' : 'other',
          place: connector ? 'claude.ai' : ListedMcpServers.OTHER.place,
          transport: connector ? 'claude.ai' : 'web',
          runs: '',
          tools: [],
        };
      });
  }

  // A server as claude reported it (server), as the page lists it, or undefined when it
  // has no name. A state the page doesn't know is taken as failed, saying what claude
  // called it.
  private static serverOf(server: ClaudeMcpServer) {
    if (typeof server.name !== 'string' || !server.name) return undefined;
    const known = typeof server.status === 'string' ? ListedMcpServers.STATUSES.get(server.status) : undefined;
    const problem = ListedMcpServers.problemOf(server, known);
    const { scope, place } = (typeof server.scope === 'string' && ListedMcpServers.SCOPES.get(server.scope)) || ListedMcpServers.OTHER;
    return {
      name: server.name,
      status: known ?? 'failed',
      ...(problem && { problem }),
      scope,
      place,
      transport: ListedMcpServers.transportOf(server.config),
      runs: McpServerConfig.runs(server.config),
      tools: ListedMcpServers.toolsOf(server.tools),
    };
  }

  // Why a server isn't connected, in claude's words, cut to PROBLEM_MAX: its error, or,
  // for a state the page doesn't know (known undefined), what claude called it.
  private static problemOf(server: ClaudeMcpServer, known?: string) {
    if (typeof server.error === 'string' && server.error.trim()) {
      const error = server.error.trim();
      return error.length > ListedMcpServers.PROBLEM_MAX ? `${error.slice(0, ListedMcpServers.PROBLEM_MAX - 1)}…` : error;
    }
    if (known === undefined) return `Claude Code says it's ${typeof server.status === 'string' ? server.status : 'in no state it names'}.`;
    return undefined;
  }

  // How claude reaches a server, by its config: its kind, or, when claude names none, a
  // program when it has a command and the web otherwise.
  private static transportOf(config: ClaudeMcpServer['config']) {
    const named = typeof config?.type === 'string' ? ListedMcpServers.TRANSPORTS.get(config.type) : undefined;
    return named ?? (typeof config?.command === 'string' ? 'stdio' : 'web');
  }

  // A server's tools, by name, as claude reported them (tools): claude doesn't say what
  // each does.
  private static toolsOf(tools: unknown) {
    if (!Array.isArray(tools)) return [];
    return tools.flatMap((tool) => (typeof tool === 'object' && tool !== null && 'name' in tool && typeof tool.name === 'string' ? [{ name: tool.name }] : []));
  }
}
