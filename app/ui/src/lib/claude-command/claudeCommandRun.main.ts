// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: one of Claude Code's commands, such as claude plugin list --json, followed to its
// end (see ClaudeCommand.run). It says what claude printed and how it ended, or, once it has
// had its time, it's ended.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';

// What came of running a command of Claude Code's: it ended, with its exit code, what it
// printed on stdout, and the end of all it said, on stdout and stderr (said); it couldn't
// start (failed, with the error, whose code is ENOENT when claude isn't installed); or it
// didn't end in time (late).
export type ClaudeCommandOutcome =
  | { kind: 'ended'; code: number | null; stdout: string; said: string }
  | { kind: 'failed'; error: NodeJS.ErrnoException }
  | { kind: 'late' };

export class ClaudeCommandRun {
  // The most of all claude says that's kept, its last, for why it couldn't.
  private static readonly MAX_SAID = 1000;

  private readonly child: ChildProcessWithoutNullStreams;
  private readonly result = Promise.withResolvers<ClaudeCommandOutcome>();
  // Whether what came of it is known (see settle).
  private settled = false;
  // What claude printed on stdout, all of it, and the end of all it said.
  private stdout = '';
  private said = '';
  // Ends claude when it times out.
  private readonly timer: NodeJS.Timeout;

  // Follows the claude just started to run the command (child), which has ms to end.
  constructor(child: ChildProcessWithoutNullStreams, ms: number) {
    this.child = child;
    this.timer = setTimeout(() => {
      this.settle({ kind: 'late' });
      this.child.kill();
    }, ms);
    this.listen();
    // claude reads nothing from its stdin here: closing it keeps it from waiting for any.
    this.child.stdin.end();
  }

  // What came of the command, once it has ended or had its time.
  outcome() {
    return this.result.promise;
  }

  // Follows what claude says, and how it ends.
  private listen() {
    this.child.stdout.setEncoding('utf8');
    this.child.stderr.setEncoding('utf8');
    this.child.stdout.on('data', (text: string) => {
      this.stdout += text;
      this.keep(text);
    });
    this.child.stderr.on('data', (text: string) => this.keep(text));
    this.child.on('error', (error: NodeJS.ErrnoException) => this.settle({ kind: 'failed', error }));
    this.child.on('close', (code) => this.settle({ kind: 'ended', code, stdout: this.stdout, said: this.said }));
    // If claude never started, writing to it fails as well; the error event says why.
    this.child.stdin.on('error', () => {});
  }

  // Keeps the end of what claude said (text), for why it couldn't.
  private keep(text: string) {
    this.said = (this.said + text).slice(-ClaudeCommandRun.MAX_SAID);
  }

  // Resolves with what came of it (outcome), once.
  private settle(outcome: ClaudeCommandOutcome) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    this.result.resolve(outcome);
  }
}
