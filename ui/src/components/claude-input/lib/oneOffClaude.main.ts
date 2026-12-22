// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started for one control request, which it answers without calling the
// model, such as for the model and effort level it works with (see ModelSettings in
// modelSettings.main.ts) or to put files back as they were (see RewindFiles in
// rewindFiles.main.ts). It's let end, as closing its stdin does, once it has answered, and
// ended once it has had its time.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import { ControlRequests } from './controlRequests.main.ts';
import { JsonLines } from '../../../lib/jsonLines.main.ts';
import type { ControlResponse } from './interfaces/ControlResponse.main.ts';
import type { StreamMessage } from './interfaces/StreamMessage.main.ts';

// What came of a one-off claude's request (see OneOffClaude.ask): claude's answer to it
// (answered); or, when none came, that it didn't answer in time (late), that it couldn't
// start (failed, with the error, whose code is ENOENT when claude isn't installed), or that
// it ended first (ended, with its exit code, the end of what it said on stderr, and why it
// said a turn failed, if it did, such as for a session to resume that isn't there).
export type OneOffAnswer =
  | { kind: 'answered'; response: ControlResponse }
  | { kind: 'late' }
  | { kind: 'failed'; error: NodeJS.ErrnoException }
  | { kind: 'ended'; code: number | null; stderr: string; failure: string | undefined };

export class OneOffClaude {
  // The most of what claude says on stderr that's kept, its last, for when it ends without
  // answering.
  private static readonly MAX_STDERR = 4096;

  private readonly child: ChildProcessWithoutNullStreams;
  // The request's ID, which claude's answer to it has.
  private readonly id: string;
  // What claude prints on stdout: stream-json, with the fields StreamMessage names.
  private readonly printed = new JsonLines<StreamMessage>();
  private readonly outcome = Promise.withResolvers<OneOffAnswer>();
  // Whether what came of the request is known (see settle).
  private settled = false;
  private stderr = '';
  // Why claude said a turn failed, if it did.
  private failure: string | undefined;
  // Gives up on claude once it has had its time.
  private readonly timer: NodeJS.Timeout;

  private constructor(args: string[], cwd: string | undefined, id: string, request: Record<string, unknown>, ms: number) {
    this.child = ClaudeCommand.spawn(args, { cwd });
    this.id = id;
    this.timer = setTimeout(() => {
      this.settle({ kind: 'late' });
      this.child.kill();
    }, ms);
    this.listen();
    this.child.stdin.write(ControlRequests.line(id, request));
  }

  // Starts claude with args, in the folder cwd, or where the app was started when it's
  // undefined, asks it request, a control request with the ID id, and resolves with what
  // came of it (see OneOffAnswer), giving up after ms milliseconds.
  static ask({ args, cwd, id, request, ms }: { args: string[]; cwd: string | undefined; id: string; request: Record<string, unknown>; ms: number }) {
    return new OneOffClaude(args, cwd, id, request, ms).outcome.promise;
  }

  // Follows what claude prints, each message as it comes (see read), and how it ends.
  private listen() {
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (text: string) => {
      for (const message of this.printed.read(text)) this.read(message);
    });
    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (text: string) => {
      this.stderr = (this.stderr + text).slice(-OneOffClaude.MAX_STDERR);
    });
    this.child.on('error', (error: NodeJS.ErrnoException) => this.settle({ kind: 'failed', error }));
    this.child.on('close', (code) => {
      for (const message of this.printed.end()) this.read(message);
      this.settle({ kind: 'ended', code, stderr: this.stderr, failure: this.failure });
    });
    // If claude never started, writing to it fails as well; the error event says why.
    this.child.stdin.on('error', () => {});
  }

  // Takes in a message claude printed (message): why a turn failed, when it says, and its
  // answer to the request.
  private read(message: StreamMessage) {
    if (message.type === 'result' && message.is_error) {
      this.failure = message.errors?.filter((each) => typeof each === 'string').join('\n') || message.result || this.failure;
    }
    if (message.type === 'control_response' && message.response?.request_id === this.id) {
      this.settle({ kind: 'answered', response: message.response });
    }
  }

  // Resolves with what came of the request (answer), once, and lets claude end, as closing
  // its stdin does.
  private settle(answer: OneOffAnswer) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    this.child.stdin.end();
    this.outcome.resolve(answer);
  }
}
