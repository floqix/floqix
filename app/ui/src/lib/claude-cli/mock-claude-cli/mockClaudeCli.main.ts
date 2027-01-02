// Runs in the main process (see the top of main.ts): a mock claude that calls no model,
// which each chat works with in an app started with --mock-claude (see ClaudeStarter in
// claudeStarter.main.ts), so the chat can be tried and checked at no cost. It reads what
// the app writes as claude does, and answers each message with a turn: it opens the turn
// as claude does (see OPENING), then prints the turn's messages, each at its time and as
// one whole line, as claude prints them. Its turns are RecordedTurns.MESSAGES, the same
// for every message, unless it's given others, such as the e2e tests give it from a file
// (see MockScriptFile), and while Claude isn't signed in where it runs, each says so
// instead (see RecordedTurns.SIGNED_OUT), as after a turn that says Anthropic has rejected
// its sign-in, which claude then removes. Its messages come from the model it works with
// (see byItsModel). It answers the app's control requests as claude does, such as with the
// skills, MCP servers and plugins of the project it works in (see MockProject), and a stop
// ends the turn under way as claude ends it. A request of its own to the app, such as to use
// a tool, holds the rest of the turn until the app answers it, as claude waits on the
// answer, and so do several that come at once, until the app has answered them all. A line
// of a turn of its own, { type: 'exit', code }, has it exit there with code, printing
// nothing more, as claude does when it fails, such as while a command runs in the background
// (see play). It needs nothing of Electron's, so the tests beside it can load it.
import crypto from 'node:crypto';
import { ClaudeCli } from '../claudeCli.main.ts';
import type { JsonObject } from '../../interfaces/JsonObject.ts';
import { JsonLines } from '../../jsonLines.main.ts';
import { MockAccount } from '../../mock-hosts/mock-host-server/mockAccount.main.ts';
import type { MockMessage } from './interfaces/MockMessage.main.ts';
import type { MockScript } from './interfaces/MockScript.main.ts';
import { ControlRequestHandlers } from './control-request-handlers/controlRequestHandlers.main.ts';
import { ControlRequestInput, type ControlRequest } from './control-request-handlers/controlRequestInput.main.ts';
import { MockModelSettings } from './mockModelSettings.main.ts';
import { MockProject } from './mockProject.main.ts';
import { MockScriptFile } from './mockScriptFile.main.ts';
import { MockTurns } from './mockTurns.main.ts';
import { PrintingTurn } from './printingTurn.main.ts';
import { RecordedTurns } from './recordedTurns.main.ts';

// The app's answer to a request of claude's (see answered): the request's ID, and for one
// to use a tool, whether the call may go ahead (behavior 'allow' or 'deny'), and for a
// denied one whether claude is to stop there (interrupt), as the app has it do.
type AppAnswer = { request_id?: string; response?: { behavior?: string; interrupt?: boolean } };

// A line the app writes to claude's stdin (see TabClaude in tabClaude.main.ts), with the
// fields read here: a message (type 'user'), with its ID and content; a control request,
// with its ID and what it asks; or the answer to one of claude's (type
// 'control_response').
type AppLine = {
  type?: string;
  uuid?: string;
  message?: { content?: unknown };
  request_id?: string;
  request?: ControlRequest;
  response?: AppAnswer;
};

// A message the app wrote, which waits its turn: its ID and content.
type AppMessage = { uuid: string; content: unknown };

export class MockClaudeCli extends ClaudeCli {
  // When it opens each turn, in milliseconds after it takes the turn's message in: its
  // start (system/init), and its echo of the message (--replay-user-messages), as claude
  // printed them in the run RecordedTurns.MESSAGES comes from.
  static readonly INIT_AT = 735;
  static readonly ECHO_AT = 1683;

  // The effort level it says it works with, as claude said then, with RecordedTurns.MODEL,
  // unless it was started with another, its project's settings give one, or it was switched
  // to one (see MockModelSettings).
  static readonly EFFORT = 'max';

  // How many lines each turn opens with: its start and the echo. A turn stopped before it
  // has printed them prints them as it stops, as claude starts a turn and ends it at once
  // when it's stopped before it has started.
  private static readonly OPENING = 2;

  private readonly turns: MockTurns;
  private readonly account: MockAccount;
  // The model and effort level it applies.
  private readonly modelSettings: MockModelSettings;
  private readonly requests: ControlRequestHandlers;
  private readonly cwd: string;
  private readonly session: string;
  // Its permission mode, as claude names it.
  private mode: string;
  // What the app writes: stream-json, with the fields AppLine names.
  private readonly written = new JsonLines<AppLine>();
  // The messages it hasn't started on, the next first.
  private readonly queue: AppMessage[] = [];
  // The turn under way, left out between turns.
  private turn?: PrintingTurn;
  // Whether the app has closed its stdin, and whether it has exited.
  private ending = false;
  private exited = false;

  // A claude started with args, as TabClaude starts one, in the folder cwd, or where the
  // app was started when it's undefined, which does as script says: by default, it
  // answers every message with RecordedTurns.MESSAGES. account is Claude's sign-in there, which
  // it reads for each message, as claude does: by default, one of its own that's signed in.
  constructor(
    args: string[],
    cwd?: string,
    script: MockScript = { turns: [RecordedTurns.MESSAGES], outputs: {} },
    account: MockAccount = MockAccount.signedIn(),
  ) {
    super();
    this.turns = new MockTurns(script.turns);
    this.account = account;
    this.cwd = cwd ?? process.cwd();
    const project = new MockProject(this.cwd);
    this.modelSettings = new MockModelSettings(args, project.modelSettings(), MockClaudeCli.EFFORT);
    this.requests = new ControlRequestHandlers(
      project,
      this.modelSettings,
      script,
      (id, cancelQueued) => this.interrupt(id, cancelQueued),
      (mode) => (this.mode = mode ?? this.mode),
    );
    this.session = MockClaudeCli.sessionOf(args);
    this.mode = MockClaudeCli.modeOf(args);
  }

  // What a mock claude is to do in place of its own turn, for the constructor's script, as
  // file says. Throws when the file can't be read or doesn't say that (see MockScriptFile).
  static scriptIn(file: string): MockScript {
    return MockScriptFile.read(file);
  }

  write(text: string) {
    if (this.ending) return;
    for (const line of this.written.read(text)) this.read(line);
  }

  end() {
    if (this.ending) return;
    this.ending = true;
    this.next();
  }

  // It runs in the app's main process, so the CPU and memory usage of a session with it is
  // the app's own.
  pid() {
    return process.pid;
  }

  // The session it works in: the one --resume names, which claude goes on in, unless
  // --fork-session has it start a new one, as it does for a new conversation.
  private static sessionOf(args: string[]) {
    const resume = args.indexOf('--resume');
    const resumed = resume < 0 ? undefined : args[resume + 1];
    return resumed && !args.includes('--fork-session') ? resumed : crypto.randomUUID();
  }

  // The permission mode it starts in (--permission-mode), as claude names it once it
  // runs, which calls Manual 'default'.
  private static modeOf(args: string[]) {
    const index = args.indexOf('--permission-mode');
    const mode = index < 0 ? undefined : args[index + 1];
    return !mode || mode === 'manual' ? 'default' : mode;
  }

  // claude's answer to the app's control request with the ID id when it has done as
  // asked, which says response.
  private static success(id: string, response: object) {
    return { type: 'control_response', response: { subtype: 'success', request_id: id, response } };
  }

  // Takes in a line the app wrote (line): a message waits its turn, a control request is
  // answered, and the app's answer to a request of claude's lets the turn waiting on it go
  // on (see answered). Anything else is left alone.
  private read(line: AppLine) {
    if (line.type === 'user') {
      this.queue.push({ uuid: line.uuid ?? crypto.randomUUID(), content: line.message?.content });
      this.next();
    } else if (line.type === 'control_request' && typeof line.request_id === 'string') {
      this.answer(line.request_id, line.request ?? {});
    } else if (line.type === 'control_response' && line.response) {
      this.answered(line.response);
    }
  }

  // Takes the app's answer to a request of claude's that the turn under way waits on (see
  // PrintingTurn): the rest of the turn comes, once it waits on no other, but for a denied
  // tool call that the answer stops Claude at (interrupt), as the app's denials do, where the
  // turn ends as a stop ends it.
  private answered(answer: AppAnswer) {
    const turn = this.turn;
    const { request_id: id } = answer;
    if (!turn || id === undefined || !turn.waitsOn(id)) return;
    if (MockClaudeCli.stopsClaude(answer)) {
      this.endTurn(this.stoppedLines(turn));
      return;
    }
    turn.answered(id);
    if (turn.isOver()) this.endTurn([]);
  }

  // Whether the app's answer denies a tool call and stops Claude there.
  private static stopsClaude(answer: AppAnswer) {
    return answer.response?.behavior === 'deny' && answer.response.interrupt === true;
  }

  // Ends the turn under way with lines, a moment from now, then starts on the next
  // message.
  private endTurn(lines: object[]) {
    this.turn = undefined;
    this.printSoon(lines, () => this.next());
  }

  // Answers the app's control request with the ID id (request), as claude does (see
  // ControlRequestHandlers).
  private answer(id: string, request: ControlRequest) {
    const { response, messages } = this.requests.handle(new ControlRequestInput(id, request));
    if (response) this.printSoon([MockClaudeCli.success(id, response), ...messages.map((message) => this.ofSession(message))]);
  }

  // Stops the turn under way, as claude does when the app asks it to (see interrupt in
  // tabClaude.main.ts): a turn that hasn't opened yet opens (see OPENING), and the turn
  // ends with the stop, in an error. The messages it hasn't started on go next, unless
  // cancelQueued drops them.
  private interrupt(id: string, cancelQueued: boolean) {
    if (cancelQueued) this.queue.splice(0);
    const answer = MockClaudeCli.success(id, { still_queued: this.queue.map((message) => message.uuid) });
    this.endTurn([answer, ...(this.turn ? this.stoppedLines(this.turn) : [])]);
  }

  // How a turn ends that's stopped partway (turn), as claude ends it: no more of it
  // comes, and it opens first if it hadn't (see OPENING), then says it was interrupted
  // and ends in an error.
  private stoppedLines(turn: PrintingTurn) {
    turn.stop();
    return [
      ...turn.unprintedOf(MockClaudeCli.OPENING).map((message) => this.ofSession(message)),
      this.ofSession({
        type: 'user',
        message: { role: 'user', content: [{ type: 'text', text: '[Request interrupted by user]' }] },
        parent_tool_use_id: null,
      }),
      this.ofSession({ type: 'result', subtype: 'error_during_execution', is_error: true, num_turns: 0, permission_denials: [] }),
    ];
  }

  // Starts on the next message once no turn is under way, or exits once the app has
  // closed its stdin and no message is left.
  private next() {
    if (this.turn) return;
    if (this.queue.length > 0) this.startTurn();
    else if (this.ending) this.exit();
  }

  // Starts a turn for the next message: it opens it (see opening), then prints the
  // messages it answers with, its turn's (see the constructor), or that it isn't signed in,
  // each at its time from now, and once it has printed the last, starts on the next message.
  private startTurn() {
    const message = this.queue.shift();
    if (!message) return;
    const lines = [...this.opening(message), ...(this.account.isSignedIn() ? this.turns.next() : RecordedTurns.SIGNED_OUT)];
    this.turn = new PrintingTurn(lines, (line) => this.play(line), () => this.turnPrinted());
  }

  // Prints a line of the turn under way (message), as claude prints each, unless it's the
  // mock's own { type: 'exit', code }, which has it exit there with code instead, as
  // claude does when it fails: the turn stops, and nothing more is printed. What one of
  // claude's own commands printed, such as /effort low, switches what it applies, as
  // claude switches when it runs one.
  private play(message: object) {
    const code = MockClaudeCli.exitCode(message);
    if (code === undefined) {
      if (MockClaudeCli.saysRejected(message)) this.account.signOut();
      const command = MockClaudeCli.commandIn(message);
      if (command) this.modelSettings.commandRan(command);
      this.print(this.ofSession(this.byItsModel(message)));
      return;
    }
    this.turn?.stop();
    this.turn = undefined;
    this.queue.splice(0);
    this.exit(code);
  }

  // A line of a turn (message) as claude prints it: a message of Claude's names the model that
  // wrote it, the one the mock works with as it prints it, unless the turn names another, as
  // for one that claude has fallen back to.
  private byItsModel(message: object) {
    if (!('type' in message) || message.type !== 'assistant' || !('message' in message) || typeof message.message !== 'object') return message;
    return { ...message, message: { model: this.modelSettings.applied().model, ...message.message } };
  }

  // Whether a line of a turn (message) says that Claude's sign-in doesn't work.
  private static saysRejected(message: object) {
    return 'error' in message && message.error === 'authentication_failed';
  }

  // The command of claude's own whose output a line of a turn (message) is, such as
  // /effort low, or undefined for any other line.
  private static commandIn(message: object) {
    if (!('local_command_run' in message) || typeof message.local_command_run !== 'object' || message.local_command_run === null) return undefined;
    // A turn comes in as JSON, from a file of the tests' (see MockScriptFile): each field is
    // checked before it's used.
    const { command, args } = message.local_command_run as JsonObject;
    return { ...(typeof command === 'string' ? { command } : {}), ...(typeof args === 'string' ? { args } : {}) };
  }

  // The code a line of a turn (message) has the mock exit with, when it's
  // { type: 'exit', code }, or undefined.
  private static exitCode(message: object) {
    if (!('type' in message) || message.type !== 'exit' || !('code' in message)) return undefined;
    return typeof message.code === 'number' ? message.code : undefined;
  }

  // The lines a turn for message opens with, at the times claude printed them: its start,
  // and its echo of the message.
  private opening(message: AppMessage): MockMessage[] {
    const start = { type: 'system', subtype: 'init', cwd: this.cwd, model: this.modelSettings.applied().model, permissionMode: this.mode };
    const echo = { type: 'user', message: { role: 'user', content: message.content }, parent_tool_use_id: null, uuid: message.uuid, isReplay: true };
    return [
      { at: MockClaudeCli.INIT_AT, line: JSON.stringify(start) },
      { at: MockClaudeCli.ECHO_AT, line: JSON.stringify(echo) },
    ];
  }

  // Ends the turn under way, which has printed its last line, and starts on the next
  // message.
  private turnPrinted() {
    this.turn = undefined;
    this.next();
  }

  // A line of the session's (message), as claude prints it: with the session's ID, and an
  // ID of its own unless it has one already, as an echo has its message's.
  private ofSession(message: object) {
    return { uuid: crypto.randomUUID(), ...message, session_id: this.session };
  }

  // Prints lines a moment from now, as claude answers what the app writes, rather than
  // while the app writes it, then does then, when given.
  private printSoon(lines: object[], then?: () => void) {
    setImmediate(() => {
      for (const line of lines) this.print(line);
      then?.();
    });
  }

  // Prints message as claude prints each: as a line of JSON.
  private print(message: object) {
    this.emit('stdout', `${JSON.stringify(message)}\n`);
  }

  // Exits with code, as claude does once its stdin has closed and it has done what it was
  // told, with 0, or when it fails (see play), a moment later, as a process's end comes
  // after what it printed.
  private exit(code = 0) {
    if (this.exited) return;
    this.exited = true;
    setImmediate(() => this.emit('close', code, null));
  }
}
