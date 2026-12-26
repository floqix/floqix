// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a claude started for one control request, or a few, which it answers without
// calling the model, such as for the model and effort level it works with and the models
// it offers (see ModelSettings in modelSettings.main.ts) or to restore files to how they
// were (see RewindFiles in rewindFiles.main.ts). It's let end, as closing its stdin does,
// once it has answered them all, and ended once it has had its time.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { ClaudeCommand } from '../../../lib/claudeCommand.main.ts';
import { ControlRequests } from './controlRequests.main.ts';
import { JsonLines } from '../../../lib/jsonLines.main.ts';
import type { ControlResponse } from '../../../lib/claude-client/interfaces/ControlResponse.main.ts';
import type { StreamMessage } from '../../../lib/claude-client/interfaces/StreamMessage.main.ts';

// Why a one-off claude gave no answer: it didn't answer in time (late), it couldn't start
// (failed, with the error, whose code is ENOENT when claude isn't installed), or it ended
// first (ended, with its exit code, the end of what it said on stderr, and why it said a
// turn failed, if it did, such as for a session to resume that isn't there).
type OneOffFailure =
  | { kind: 'late' }
  | { kind: 'failed'; error: NodeJS.ErrnoException }
  | { kind: 'ended'; code: number | null; stderr: string; failure: string | undefined };

// What came of a one-off claude's request (see OneOffClaude.ask): claude's answer to it
// (answered), or why none came.
export type OneOffAnswer = { kind: 'answered'; response: ControlResponse } | OneOffFailure;

// What came of a one-off claude's requests (see OneOffClaude.askEach): claude's answers to
// them all, in the order they were asked (answered), or why they didn't all come.
export type OneOffAnswers = { kind: 'answered'; responses: ControlResponse[] } | OneOffFailure;

// A control request for a one-off claude, with the ID claude's answer to it has.
type OneOffRequest = { id: string; request: Record<string, unknown> };

export class OneOffClaude {
  // The most of what claude says on stderr that's kept, its last, for when it ends without
  // answering.
  private static readonly MAX_STDERR = 4096;

  private readonly child: ChildProcessWithoutNullStreams;
  // The requests' IDs, in the order they were asked, and claude's answers so far, by ID.
  private readonly ids: string[];
  private readonly responses = new Map<string, ControlResponse>();
  // What claude prints on stdout: stream-json, with the fields StreamMessage names.
  private readonly printed = new JsonLines<StreamMessage>();
  private readonly outcome = Promise.withResolvers<OneOffAnswers>();
  // Whether what came of the requests is known (see settle).
  private settled = false;
  private stderr = '';
  // Why claude said a turn failed, if it did.
  private failure: string | undefined;
  // Ends claude when it times out.
  private readonly timer: NodeJS.Timeout;

  private constructor(args: string[], cwd: string | undefined, requests: OneOffRequest[], ms: number) {
    this.child = ClaudeCommand.spawn(args, { cwd });
    this.ids = requests.map((each) => each.id);
    this.timer = setTimeout(() => {
      this.settle({ kind: 'late' });
      this.child.kill();
    }, ms);
    this.listen();
    for (const each of requests) this.child.stdin.write(ControlRequests.line(each.id, each.request));
  }

  // Starts claude with args, in the folder cwd, or where the app was started when it's
  // undefined, asks it request, a control request with the ID id, and resolves with what
  // came of it (see OneOffAnswer), timing out after ms milliseconds.
  static async ask({ args, cwd, id, request, ms }: { args: string[]; cwd: string | undefined; id: string; request: Record<string, unknown>; ms: number }): Promise<OneOffAnswer> {
    const answers = await OneOffClaude.askEach({ args, cwd, requests: [{ id, request }], ms });
    return answers.kind === 'answered' ? { kind: 'answered', response: answers.responses[0] } : answers;
  }

  // Starts claude with args, in the folder cwd, or where the app was started when it's
  // undefined, asks it each of requests, one after another, and resolves with what came of
  // them (see OneOffAnswers), timing out after ms milliseconds, so one claude answers
  // what would otherwise take one each.
  static askEach({ args, cwd, requests, ms }: { args: string[]; cwd: string | undefined; requests: OneOffRequest[]; ms: number }) {
    return new OneOffClaude(args, cwd, requests, ms).outcome.promise;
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
  // answer to one of the requests, which settles them once it's the last.
  private read(message: StreamMessage) {
    if (message.type === 'result' && message.is_error) {
      this.failure = message.errors?.filter((each) => typeof each === 'string').join('\n') || message.result || this.failure;
    }
    const id = message.type === 'control_response' ? message.response?.request_id : undefined;
    if (message.response && id !== undefined && this.ids.includes(id)) {
      this.responses.set(id, message.response);
      if (this.responses.size === this.ids.length) this.settle({ kind: 'answered', responses: this.ids.map((each) => this.responses.get(each) ?? {}) });
    }
  }

  // Resolves with what came of the requests (answers), once, and lets claude end, as
  // closing its stdin does.
  private settle(answers: OneOffAnswers) {
    if (this.settled) return;
    this.settled = true;
    clearTimeout(this.timer);
    this.child.stdin.end();
    this.outcome.resolve(answers);
  }
}
