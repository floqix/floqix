// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started to run one of its claude plugin commands for the Skills page
// (see RealClaudePlugins), such as claude plugin list --json, in your home folder. It says
// what it printed and how it ended, or, once it has had its time, it's ended.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import os from 'node:os';
import { ClaudeCommand } from '../../../../../lib/claudeCommand.main.ts';
import type { ClaudePluginOutcome } from '../claudePlugins.main.ts';

export class ClaudePluginCommand {
  // The most of all claude says that's kept, its last, for why it couldn't.
  private static readonly MAX_SAID = 1000;

  private readonly child: ChildProcessWithoutNullStreams;
  private readonly outcome = Promise.withResolvers<ClaudePluginOutcome>();
  // Whether what came of it is known (see settle).
  private settled = false;
  // What claude printed on stdout, all of it, and the end of all it said.
  private stdout = '';
  private said = '';
  // Ends claude when it times out.
  private readonly timer: NodeJS.Timeout;

  private constructor(args: string[], ms: number) {
    this.child = ClaudeCommand.spawn(['plugin', ...args], { cwd: os.homedir() });
    this.timer = setTimeout(() => {
      this.settle({ kind: 'late' });
      this.child.kill();
    }, ms);
    this.listen();
    // claude reads nothing from its stdin here: closing it keeps it from waiting for any.
    this.child.stdin.end();
  }

  // Runs claude plugin with args, giving it ms to end, and resolves with what came of it.
  static run(args: string[], ms: number) {
    return new ClaudePluginCommand(args, ms).outcome.promise;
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
    this.said = (this.said + text).slice(-ClaudePluginCommand.MAX_SAID);
  }

  // Resolves with what came of it (outcome), once.
  private settle(outcome: ClaudePluginOutcome) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    this.outcome.resolve(outcome);
  }
}
