// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started to run claude mcp remove, which takes an MCP server out of
// Claude Code's settings, for the Skills page to remove one of yours (see
// McpServerRemoval). It says what it did and ends, or, once it has had its time, it's
// ended.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import os from 'node:os';
import type { McpConfigScope, McpServerChange } from '../../../../lib/bridge.ts';
import { ClaudeCommand } from '../../../claude-input/claudeCommand.main.ts';

export class ClaudeMcpRemove {
  // How long claude may take, which it does only when something's wrong: it reads its
  // settings, writes them, and ends.
  private static readonly TIME_LIMIT_MS = 30_000;

  // The most of what claude says that's kept, its last, for why it couldn't.
  private static readonly MAX_SAID = 1000;

  private readonly child: ChildProcessWithoutNullStreams;
  private readonly outcome = Promise.withResolvers<McpServerChange>();
  // Whether what came of it is known (see settle).
  private settled = false;
  // What claude said, on stdout and on stderr, as it said it.
  private said = '';
  // Gives up on claude once it has had its time.
  private readonly timer: NodeJS.Timeout;

  private constructor(name: string, scope: McpConfigScope, cwd: string) {
    this.child = ClaudeCommand.spawn(ClaudeMcpRemove.args(name, scope), { cwd });
    this.timer = setTimeout(() => {
      this.settle({ problem: "Claude Code didn't remove it in time." });
      this.child.kill();
    }, ClaudeMcpRemove.TIME_LIMIT_MS);
    this.listen();
    // claude reads nothing from its stdin here: closing it keeps it from waiting for any.
    this.child.stdin.end();
  }

  // Takes the server named name out of the Claude Code settings that scope says (see
  // McpConfigScope), as claude mcp remove does in the folder cwd: by default your home
  // folder, where the Skills page asks claude which servers it has (see SkillsPage.main.ts),
  // so a server in a folder's own settings comes out of that folder's. Resolves with what
  // came of it, in claude's words when it couldn't.
  static run(name: string, scope: McpConfigScope, cwd = os.homedir()) {
    return new ClaudeMcpRemove(name, scope, cwd).outcome.promise;
  }

  // claude's arguments for taking the server named name out of scope's settings, the name
  // last, after --, so that a name starting with a dash is taken as a name.
  static args(name: string, scope: McpConfigScope) {
    return ['mcp', 'remove', '--scope', scope, '--', name];
  }

  // Why claude couldn't start (error), in a sentence.
  private static whyNotStarted(error: NodeJS.ErrnoException) {
    if (error.code === 'ENOENT') return "Claude Code isn't installed, so Floqix can't remove it.";
    return `Claude Code couldn't start: ${error.message}`;
  }

  // Follows what claude says, and how it ends: having removed the server, or not, saying
  // why.
  private listen() {
    for (const stream of [this.child.stdout, this.child.stderr]) {
      stream.setEncoding('utf8');
      stream.on('data', (text: string) => {
        this.said = (this.said + text).slice(-ClaudeMcpRemove.MAX_SAID);
      });
    }
    this.child.on('error', (error: NodeJS.ErrnoException) => this.settle({ problem: ClaudeMcpRemove.whyNotStarted(error) }));
    this.child.on('close', (code) => {
      const said = this.said.trim();
      this.settle(code === 0 ? {} : { problem: said || `Claude Code couldn't remove it, and exited with code ${String(code)}.` });
    });
    // If claude never started, writing to it fails as well; the error event says why.
    this.child.stdin.on('error', () => {});
  }

  // Resolves with what came of it (change), once.
  private settle(change: McpServerChange) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    this.outcome.resolve(change);
  }
}
