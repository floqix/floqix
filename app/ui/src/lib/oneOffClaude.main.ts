// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started only for a question or two that it answers without calling the
// model, such as which models it offers (see ModelSettings) or which MCP servers it has (see
// McpStatusCheck), or to restore files to how they were (see RewindFiles). It's let end once it
// has answered, and given up on once it has had its time.
import type { ClaudeCli } from './claude-cli/claudeCli.main.ts';
import { ClaudeClient } from './claude-client/claudeClient.main.ts';
import type { ClaudeListener } from './claude-client/interfaces/ClaudeListener.main.ts';
import type { StreamMessage } from './claude-client/interfaces/StreamMessage.main.ts';

// Why a one-off claude didn't answer all it was asked: it had no more time (late); it couldn't
// start (failed, with the error, whose code is ENOENT when claude isn't installed); or it ended
// first (ended, with its exit code, the end of what it said on stderr, and why it said a turn
// failed, if it did, such as for a session to resume that isn't there).
export type OneOffProblem =
  | { kind: 'late' }
  | { kind: 'failed'; error: NodeJS.ErrnoException }
  | { kind: 'ended'; code: number | null; stderr: string; failure: string | undefined };

export class OneOffClaude implements Pick<ClaudeListener, 'turnEnded'> {
  // How long claude has to answer, in ms, unless it's given another time: it answers at once,
  // once it has started, which can take a few seconds, more on a host.
  static readonly ANSWER_MS = 30_000;

  // The most of what claude says on stderr that's kept, its last, for when it ends first.
  private static readonly MAX_STDERR = 4096;

  private readonly cli: ClaudeCli;
  private readonly claude: ClaudeClient;
  private readonly timer: NodeJS.Timeout;
  private stderr = '';
  // Why claude said a turn failed, if it did.
  private failure: string | undefined;
  // What went wrong first, if anything has.
  private problem: OneOffProblem | undefined;

  private constructor(cli: ClaudeCli, ms: number) {
    this.cli = cli;
    // The client hears of claude's end before this does, but what waits on it goes on only once
    // both have, so ask knows what went wrong by then.
    this.claude = new ClaudeClient(cli, this);
    cli.on('stderr', (text) => {
      this.stderr = (this.stderr + text).slice(-OneOffClaude.MAX_STDERR);
    });
    cli.on('error', (error) => this.wentWrong({ kind: 'failed', error }));
    cli.on('close', (code) => this.wentWrong({ kind: 'ended', code, stderr: this.stderr, failure: this.failure }));
    this.timer = setTimeout(() => {
      this.wentWrong({ kind: 'late' });
      this.claude.giveUp();
    }, ms);
  }

  // Has ask ask the claude that cli runs, which was started for this alone, with
  // ClaudeClient.ARGS, through its client. Resolves with what ask came to (answer), and when
  // claude didn't answer it all within ms milliseconds, with why (problem). ask then went on as
  // it does once claude has ended, so answer is what it made of the answers that came.
  static async ask<Answer>(cli: ClaudeCli, ask: (claude: ClaudeClient) => Promise<Answer>, ms = OneOffClaude.ANSWER_MS): Promise<{ answer: Answer; problem: OneOffProblem | undefined }> {
    const oneOff = new OneOffClaude(cli, ms);
    const answer = await ask(oneOff.claude);
    oneOff.finish();
    return { answer, problem: oneOff.problem };
  }

  turnEnded({ is_error: isError, errors, result }: StreamMessage) {
    if (isError) this.failure = errors?.filter((each) => typeof each === 'string').join('\n') || result || this.failure;
  }

  private wentWrong(problem: OneOffProblem) {
    this.problem ??= problem;
  }

  // Lets claude end, as there's nothing more to ask it, unless it has ended, or been given up
  // on.
  private finish() {
    clearTimeout(this.timer);
    if (!this.problem) this.cli.end();
  }
}
