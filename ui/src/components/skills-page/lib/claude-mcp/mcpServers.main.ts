// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the MCP servers Claude has in every session, as the Skills page lists them
// (see McpServer in src/lib/bridge.ts), from what claude reported when the app asked it
// (see McpStatusCheck in mcpStatusCheck.main.ts): each server's name, whether Claude Code
// connects to it, where it comes from, what it runs and its tools, in the page's words,
// A to Z; or, when claude couldn't say, why not. And the servers removed on the page that
// Claude Code's settings now block, which claude doesn't report, by their names.
import type { McpCheck, McpConfigScope, McpServer, McpServerScope, McpServerStatus, McpTransport } from '../../../../lib/bridge.ts';
import type { ClaudeMcpServer } from './interfaces/ClaudeMcpServer.main.ts';
import type { McpStatusAnswer } from './mcpStatusCheck.main.ts';

// Where a server comes from, in the page's words (see McpServers.SCOPES).
type Source = { scope: McpServerScope; place: string; configScope?: McpConfigScope };

export class McpServers {
  // Claude Code's states for a server, by what the page calls each: connected; waiting
  // for you to sign in; failed; still connecting; or disabled.
  private static readonly STATUSES: Record<string, McpServerStatus> = {
    connected: 'connected',
    'needs-auth': 'needs-sign-in',
    failed: 'failed',
    pending: 'connecting',
    disabled: 'disabled',
  };

  // Claude Code's scopes, which say where a server comes from, by what the page calls
  // each and where it says the server is. A server in your settings, for every folder
  // (user) or for the folder claude works in (local), is yours; one in that folder's
  // .mcp.json (project) is that folder's, and claude works in your home folder (see
  // SkillsPage.main.ts). Each of those three is in Claude Code's settings, under the same
  // name as claude mcp remove takes (configScope).
  private static readonly SCOPES: Record<string, Source> = {
    user: { scope: 'user', place: 'User scope', configScope: 'user' },
    local: { scope: 'local', place: 'Local scope', configScope: 'local' },
    project: { scope: 'project', place: 'Your home folder', configScope: 'project' },
    claudeai: { scope: 'claude.ai', place: 'claude.ai' },
    plugin: { scope: 'plugin', place: 'A plugin' },
    enterprise: { scope: 'managed', place: 'Managed by your organization' },
    managed: { scope: 'managed', place: 'Managed by your organization' },
  };

  // Where a server comes from when Claude Code names a scope the page doesn't know.
  private static readonly OTHER: Source = { scope: 'other', place: 'Claude Code' };

  // How a claude.ai connector's name starts, as Claude Code names each.
  private static readonly CONNECTOR = 'claude.ai ';

  // Claude Code's kinds of server, by how the page says claude reaches each: a program it
  // starts; a URL on the web, over HTTP, server-sent events or a WebSocket; a
  // connector on your claude.ai account; or the app that started claude, as the Agent
  // SDK runs an app's own tools.
  private static readonly TRANSPORTS: Record<string, McpTransport> = {
    stdio: 'stdio',
    http: 'web',
    sse: 'web',
    ws: 'web',
    'claudeai-proxy': 'claude.ai',
    sdk: 'app',
  };

  // The longest claude's reason for a failed server may be, in characters: the rest is
  // cut, as it can be a whole error log.
  private static readonly PROBLEM_MAX = 500;

  // What a check came to (answer; see McpStatusAnswer), for the page: the servers claude
  // named, or why it couldn't say, in a sentence.
  static checked(answer: McpStatusAnswer): McpCheck {
    if (answer.kind === 'answered') return { servers: McpServers.fromReport(answer.servers) };
    if (answer.kind === 'late') return { problem: "Claude Code didn't say which MCP servers it has in time." };
    if (answer.kind === 'failed' && answer.error.code === 'ENOENT') {
      return { problem: "Claude Code isn't installed, so Floqix can't ask it for its MCP servers." };
    }
    if (answer.kind === 'failed') return { problem: `Claude Code couldn't start: ${answer.error.message}` };
    const said = answer.stderr.trim();
    return { problem: `Claude Code exited before it said which MCP servers it has${said ? `: ${said}` : `, with code ${String(answer.code)}.`}` };
  }

  // The servers claude reported (report), each as the page lists it, by name; a report
  // with no name is left out.
  static fromReport(report: unknown[]): McpServer[] {
    return report
      .map((each) => McpServers.serverOf(each))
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
        const connector = name.startsWith(McpServers.CONNECTOR);
        return {
          name,
          status: 'removed',
          scope: connector ? 'claude.ai' : 'other',
          place: connector ? 'claude.ai' : McpServers.OTHER.place,
          transport: connector ? 'claude.ai' : 'web',
          runs: '',
          tools: [],
        };
      });
  }

  // A server as claude reported it (report), as the page lists it, or undefined when it
  // has no name. A state the page doesn't know is taken as failed, saying what claude
  // called it.
  private static serverOf(report: unknown): McpServer | undefined {
    if (typeof report !== 'object' || report === null) return undefined;
    // What claude reported of the server: each field is checked below before use.
    const server = report as ClaudeMcpServer;
    if (typeof server.name !== 'string' || !server.name) return undefined;
    const known = typeof server.status === 'string' ? McpServers.STATUSES[server.status] : undefined;
    const problem = McpServers.problemOf(server, known);
    const { scope, place, configScope } = (typeof server.scope === 'string' && McpServers.SCOPES[server.scope]) || McpServers.OTHER;
    return {
      name: server.name,
      status: known ?? 'failed',
      ...(problem && { problem }),
      scope,
      place,
      ...(configScope && { configScope }),
      transport: McpServers.transportOf(server.config),
      runs: McpServers.runsOf(server.config),
      tools: McpServers.toolsOf(server.tools),
    };
  }

  // Why a server isn't connected, in claude's words, cut to PROBLEM_MAX: its error, or,
  // for a state the page doesn't know (known undefined), what claude called it.
  private static problemOf(server: ClaudeMcpServer, known: McpServerStatus | undefined) {
    if (typeof server.error === 'string' && server.error.trim()) {
      const error = server.error.trim();
      return error.length > McpServers.PROBLEM_MAX ? `${error.slice(0, McpServers.PROBLEM_MAX - 1)}…` : error;
    }
    if (known === undefined) return `Claude Code says it's ${typeof server.status === 'string' ? server.status : 'in no state it names'}.`;
    return undefined;
  }

  // How claude reaches a server, by its config: its kind, or, when claude names none, a
  // program when it has a command and the web otherwise.
  private static transportOf(config: ClaudeMcpServer['config']): McpTransport {
    if (typeof config?.type === 'string' && McpServers.TRANSPORTS[config.type]) return McpServers.TRANSPORTS[config.type];
    return typeof config?.command === 'string' ? 'stdio' : 'web';
  }

  // What a server runs, by its config: the command claude starts, with its arguments, an
  // argument with a space in it in double quotes, as a terminal takes it; or its URL; or
  // '' when its config says neither.
  private static runsOf(config: ClaudeMcpServer['config']) {
    if (typeof config?.command === 'string') {
      const args = Array.isArray(config.args) ? config.args.filter((arg) => typeof arg === 'string') : [];
      return [config.command, ...args].map((part) => (/\s/.test(part) ? `"${part}"` : part)).join(' ');
    }
    return typeof config?.url === 'string' ? config.url : '';
  }

  // A server's tools, by name, as claude reported them (tools): claude doesn't say what
  // each does.
  private static toolsOf(tools: unknown) {
    if (!Array.isArray(tools)) return [];
    return tools.flatMap((tool) => (typeof tool === 'object' && tool !== null && 'name' in tool && typeof tool.name === 'string' ? [{ name: tool.name }] : []));
  }
}
