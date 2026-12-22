// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started to say which MCP servers Claude has, and how each is, without
// calling the model, for the Skills page (see McpServers in mcpServers.main.ts). claude
// starts connecting to its servers as it starts, and names them in its answer to
// mcp_status, a control request: each connected, failed, waiting for you to sign in, or
// still connecting (pending). So it's asked every POLL_MS until it has finished
// connecting, and then let end, as closing its stdin does; or, once it has had its time,
// it's ended, and what it said last is the answer.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { JsonLines } from '../../../lib/jsonLines.main.ts';
import { ClaudeCommand } from '../../claude-input/claudeCommand.main.ts';
import { ControlRequests } from '../../claude-input/lib/controlRequests.main.ts';
import type { McpStatusLine } from './interfaces/McpStatusLine.main.ts';

// What came of asking (see McpStatusCheck.run): the servers claude named, each as it
// reported it, once it had finished connecting (settled), or as they were when it ran out
// of time; or, when it named none, that claude couldn't start (failed, with the error,
// whose code is ENOENT when claude isn't installed), that it ended first (ended, with its
// exit code and the end of what it said on stderr), or that it didn't answer in time
// (late).
export type McpStatusAnswer =
  | { kind: 'answered'; servers: unknown[]; settled: boolean }
  | { kind: 'failed'; error: NodeJS.ErrnoException }
  | { kind: 'ended'; code: number | null; stderr: string }
  | { kind: 'late' };

export class McpStatusCheck {
  // The IDs of the app's requests: that claude starts (initialize), and which servers it
  // has (mcp_status).
  private static readonly START_ID = 'start';
  private static readonly STATUS_ID = 'mcp-status';

  // How often claude is asked again while it's still connecting to a server.
  private static readonly POLL_MS = 500;

  // How long claude may name no server, once it has started, before that's its answer:
  // it names each a moment after it starts, as it starts connecting to it.
  private static readonly QUIET_MS = 3000;

  // The most of what claude says on stderr that's kept, its last, for when it ends first.
  private static readonly MAX_STDERR = 4096;

  private readonly child: ChildProcessWithoutNullStreams;
  // What claude prints on stdout: stream-json, of which only its answers are read.
  private readonly printed = new JsonLines<McpStatusLine>();
  private readonly outcome = Promise.withResolvers<McpStatusAnswer>();
  // Whether what came of asking is known (see settle).
  private settled = false;
  private stderr = '';
  // When claude said it had started, from which QUIET_MS counts.
  private startedAt = 0;
  // The servers claude named in its last answer, once it has given one.
  private last: unknown[] | undefined;
  // Asks claude again (see took), and gives up on it once it has had its time.
  private again: NodeJS.Timeout | undefined;
  private readonly timer: NodeJS.Timeout;

  private constructor(args: string[], cwd: string, ms: number) {
    this.child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...args], { cwd });
    this.timer = setTimeout(() => {
      this.settle(this.last ? { kind: 'answered', servers: this.last, settled: false } : { kind: 'late' });
      this.child.kill();
    }, ms);
    this.listen();
    this.child.stdin.write(ControlRequests.line(McpStatusCheck.START_ID, { subtype: 'initialize' }));
  }

  // Starts claude in the folder cwd, with args after the app's own, asks it which MCP
  // servers it has until it has finished connecting to them, and resolves with what came
  // of it (see McpStatusAnswer), giving up after ms milliseconds.
  static run({ args, cwd, ms }: { args: string[]; cwd: string; ms: number }) {
    return new McpStatusCheck(args, cwd, ms).outcome.promise;
  }

  // Whether any of the servers claude named (servers) is still connecting.
  private static connecting(servers: unknown[]) {
    return servers.some((server) => typeof server === 'object' && server !== null && 'status' in server && server.status === 'pending');
  }

  // Follows what claude prints, each line as it comes (see read), and how it ends.
  private listen() {
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (text: string) => {
      for (const line of this.printed.read(text)) this.read(line);
    });
    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (text: string) => {
      this.stderr = (this.stderr + text).slice(-McpStatusCheck.MAX_STDERR);
    });
    this.child.on('error', (error: NodeJS.ErrnoException) => this.settle({ kind: 'failed', error }));
    this.child.on('close', (code) => this.settle(this.last ? { kind: 'answered', servers: this.last, settled: false } : { kind: 'ended', code, stderr: this.stderr }));
    // If claude never started, writing to it fails as well; the error event says why.
    this.child.stdin.on('error', () => {});
  }

  // Takes in a line claude printed (line): that it has started, which it's then asked
  // which servers it has, or its answer to that.
  private read(line: McpStatusLine) {
    if (line.type !== 'control_response') return;
    const id = line.response?.request_id;
    if (id === McpStatusCheck.START_ID) {
      this.startedAt = Date.now();
      this.ask();
    } else if (id === McpStatusCheck.STATUS_ID) {
      this.took(line.response?.response?.mcpServers);
    }
  }

  // claude's answer to mcp_status, the servers it has (servers): the answer to the check,
  // unless it's still connecting to one, or names none yet, a moment after it started,
  // when it's asked again after POLL_MS.
  private took(servers: unknown) {
    const named = Array.isArray(servers) ? servers : [];
    this.last = named;
    const early = named.length === 0 && Date.now() - this.startedAt < McpStatusCheck.QUIET_MS;
    if (McpStatusCheck.connecting(named) || early) this.again = setTimeout(this.ask, McpStatusCheck.POLL_MS);
    else this.settle({ kind: 'answered', servers: named, settled: true });
  }

  // Asks claude which MCP servers it has, and how each is.
  private readonly ask = () => {
    if (!this.settled) this.child.stdin.write(ControlRequests.line(McpStatusCheck.STATUS_ID, { subtype: 'mcp_status' }));
  };

  // Resolves with what came of asking (answer), once, and lets claude end, as closing its
  // stdin does.
  private settle(answer: McpStatusAnswer) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    clearTimeout(this.again);
    this.child.stdin.end();
    this.outcome.resolve(answer);
  }
}
