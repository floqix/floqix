// Runs in the main process (see the top of main.ts): a stand-in for claude that calls no
// model, which each chat works with in an app started with --mock-claude (see TabClaude in
// tabClaude.main.ts), so the chat can be tried and checked at no cost.
// It reads what the app writes as claude does, and answers each message with a turn: it
// opens the turn as claude does (see OPENING), then prints the turn's messages, each at
// its time and as one whole line, as claude prints them. Its turns are MESSAGES, the same
// for every message, unless it's given others, such as the e2e tests give it from a file
// (see scriptFrom), and while Claude isn't signed in where it stands in for one, each says
// so instead (see SIGNED_OUT). It answers the app's control requests as claude does, and a
// stop ends the turn under way as claude ends it. A request of its own to the app, such as to use a
// tool, holds the rest of the turn until the app answers it, as claude waits on the
// answer. A line of a turn of its own, { type: 'exit', code }, has it exit there with
// code, printing nothing more, as claude does when it fails, such as while a command runs
// in the background (see play). It needs nothing of Electron's, so the tests beside it can
// load it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { ClaudeCli } from '../../../../../lib/claudeCli.main.ts';
import { JsonLines } from '../../../../../lib/jsonLines.main.ts';
import type { MockMessage } from './interfaces/MockMessage.main.ts';
import type { MockScript } from './interfaces/MockScript.main.ts';
import { MockTurns } from './mockTurns.main.ts';
import { PrintingTurn } from './printingTurn.main.ts';

// What one of the app's control requests asks, by its subtype, such as get_settings,
// set_permission_mode (with mode), interrupt (with cancel_queued) or get_task_output
// (with task_id).
type ControlRequest = { subtype?: string; mode?: string; cancel_queued?: boolean; task_id?: string };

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
  // printed them in the run MESSAGES comes from.
  static readonly INIT_AT = 735;
  static readonly ECHO_AT = 1683;

  // The model and effort level it says it works with, as claude said then.
  static readonly MODEL = 'claude-opus-5-5';
  static readonly EFFORT = 'max';

  // How many lines each turn opens with: its start and the echo. A turn stopped before it
  // has printed them prints them as it stops, as claude starts a turn and ends it at once
  // when it's stopped before it has started.
  private static readonly OPENING = 2;

  // The file Claude reads in MESSAGES, notes.txt, and its reply.
  private static readonly NOTES = [
    'The community garden on Elm Street opened in April with twenty-four raised beds. Each',
    'bed is rented for a season by a household from the neighbourhood, and the waiting list',
    'already has thirty names on it. Volunteers built the beds from reclaimed timber donated',
    'by a local builder, and the city paid for a water line and two rain barrels.',
    '',
    'The garden committee meets on the first Saturday of each month. This year it wants to',
    'add a tool shed, a compost area shared by all the beds, and a small bed of herbs that',
    'anyone may pick from. It also plans a harvest supper in September, where each household',
    'brings a dish made from what it grew.',
    '',
    'Problems so far: slugs in the lettuce, one bed left untended since June, and arguments',
    'over who may use the long hose on weekends. The committee has proposed a hose rota.',
    '',
  ].join('\n');
  private static readonly REPLY = [
    'The Elm Street community garden opened in April with twenty-four raised beds, rented seasonally by neighbourhood households; ' +
      'thirty names are already on the waiting list. Volunteers built the beds from reclaimed timber donated by a local builder, ' +
      'and the city paid for a water line and two rain barrels.',
    '',
    'The garden committee meets on the first Saturday of each month. This year it wants a tool shed, a shared compost area and ' +
      'a small herb bed open to everyone, and plans a September harvest supper where households bring dishes made from their own produce.',
    '',
    'Problems so far are slugs in the lettuce, a bed untended since June, and weekend arguments over the long hose, ' +
      'for which the committee has proposed a rota.',
    '',
    '*(122 words)*',
  ].join('\n');

  // The messages it answers every message with, for now: what claude printed in a run in
  // December 2026, when asked to read notes.txt and sum it up, at the times it printed
  // each, but with the 89 seconds it thought before its reply cut to 3.5. Each is one line
  // of stream-json, without the session's ID or an ID of its own, which it gets as it's
  // printed (see ofSession).
  static readonly MESSAGES: MockMessage[] = [
    {
      at: 1695,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: MockClaudeCli.MODEL,
          id: 'msg_mock_1',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'thinking', thinking: '', signature: 'mock' }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 2133,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: MockClaudeCli.MODEL,
          id: 'msg_mock_1',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'tool_use', id: 'toolu_mock_1', name: 'Read', input: { file_path: 'notes.txt' } }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 2244,
      line: JSON.stringify({
        type: 'user',
        message: {
          role: 'user',
          content: [
            {
              tool_use_id: 'toolu_mock_1',
              type: 'tool_result',
              content: MockClaudeCli.NOTES.split('\n')
                .map((line, index) => `${index + 1}\t${line}`)
                .join('\n'),
            },
          ],
        },
        parent_tool_use_id: null,
        tool_use_result: {
          type: 'text',
          file: { filePath: 'notes.txt', content: MockClaudeCli.NOTES, numLines: 13, startLine: 1, totalLines: 13 },
        },
      }),
    },
    {
      at: 5738,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: MockClaudeCli.MODEL,
          id: 'msg_mock_2',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'thinking', thinking: '', signature: 'mock' }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 5745,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: MockClaudeCli.MODEL,
          id: 'msg_mock_2',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'text', text: MockClaudeCli.REPLY }],
          stop_reason: null,
        },
        parent_tool_use_id: null,
      }),
    },
    {
      at: 5763,
      line: JSON.stringify({
        type: 'result',
        subtype: 'success',
        is_error: false,
        duration_ms: 5180,
        duration_api_ms: 4793,
        num_turns: 2,
        result: MockClaudeCli.REPLY,
        stop_reason: 'end_turn',
        usage: {
          input_tokens: 4,
          cache_creation_input_tokens: 32178,
          cache_read_input_tokens: 28253,
          output_tokens: 12081,
          iterations: [{ input_tokens: 2, output_tokens: 11956, cache_read_input_tokens: 28253, cache_creation_input_tokens: 3925, type: 'message' }],
        },
        modelUsage: {
          [MockClaudeCli.MODEL]: {
            inputTokens: 4,
            outputTokens: 12081,
            cacheReadInputTokens: 28253,
            cacheCreationInputTokens: 32178,
            contextWindow: 1_000_000,
            maxOutputTokens: 128_000,
          },
        },
        permission_denials: [],
      }),
    },
  ];

  // What it answers a message with while it isn't signed in, as claude 2.1.352 did in a
  // container of the app's in December 2026: at once, without asking the model.
  private static readonly SIGNED_OUT_TEXT = 'Not logged in · Please run /login';
  static readonly SIGNED_OUT: MockMessage[] = [
    {
      at: 1684,
      line: JSON.stringify({
        type: 'assistant',
        message: {
          model: '<synthetic>',
          id: 'msg_mock_signed_out',
          type: 'message',
          role: 'assistant',
          content: [{ type: 'text', text: MockClaudeCli.SIGNED_OUT_TEXT }],
          stop_reason: 'stop_sequence',
        },
        parent_tool_use_id: null,
        error: 'authentication_failed',
        api_error: 'no_credential',
      }),
    },
    {
      at: 1738,
      line: JSON.stringify({
        type: 'result',
        subtype: 'success',
        is_error: true,
        api_error: 'no_credential',
        duration_ms: 71,
        duration_api_ms: 0,
        num_turns: 1,
        result: MockClaudeCli.SIGNED_OUT_TEXT,
        stop_reason: 'stop_sequence',
        permission_denials: [],
      }),
    },
  ];

  private readonly turns: MockTurns;
  private readonly isSignedIn: () => boolean;
  private readonly outputs: Record<string, string>;
  private readonly cwd: string;
  private readonly session: string;
  // Its permission mode, as claude names it.
  private mode: string;
  // What the app writes: stream-json, with the fields AppLine names.
  private readonly written = new JsonLines<AppLine>();
  // The messages it hasn't started on, the next first.
  private readonly queue: AppMessage[] = [];
  // The turn under way, or null between turns.
  private turn: PrintingTurn | null = null;
  // Whether the app has closed its stdin, and whether it has exited.
  private ending = false;
  private exited = false;

  // A claude started with args, as TabClaude starts one, in the folder cwd, or where the
  // app was started when it's undefined, which does as script says: by default, it
  // answers every message with MESSAGES. isSignedIn says whether Claude is signed in there
  // now, which it asks for each message, as claude reads its sign-in for each: by default,
  // it always is.
  constructor(
    args: string[],
    cwd: string | undefined,
    script: MockScript = { turns: [MockClaudeCli.MESSAGES], outputs: {} },
    isSignedIn: () => boolean = () => true,
  ) {
    super();
    this.turns = new MockTurns(script.turns);
    this.isSignedIn = isSignedIn;
    this.outputs = script.outputs;
    this.cwd = cwd ?? process.cwd();
    this.session = MockClaudeCli.sessionOf(args);
    this.mode = MockClaudeCli.modeOf(args);
  }

  // What a stand-in does in place of its own turn (see MockScript), as the file at path
  // says, as the e2e tests give an app started with --mock-claude=<file> (see
  // TabClaude in tabClaude.main.ts): JSON of { turns, outputs }, each turn a list of { at, line }, as
  // MockMessage has them, but for each line being one of claude's messages, as an object,
  // rather than its line of JSON, and outputs, which may be left out, the text each
  // command printed by its task's ID. Throws when the file can't be read or isn't that.
  static scriptFrom(path: string): MockScript {
    // Checked below, as the file is written by hand, or by a test.
    const { turns, outputs = {} } = JSON.parse(fs.readFileSync(path, 'utf8')) as { turns?: unknown; outputs?: unknown };
    if (!Array.isArray(turns) || turns.length === 0 || !turns.every(MockClaudeCli.isTurn)) {
      throw new Error(`${path} doesn't hold { turns }, each a list of { at, line }.`);
    }
    if (typeof outputs !== 'object' || outputs === null || !Object.values(outputs).every((output) => typeof output === 'string')) {
      throw new Error(`${path} has outputs that aren't each a command's text by its task's ID.`);
    }
    return {
      turns: turns.map((turn) => turn.map(({ at, line }) => ({ at, line: JSON.stringify(line) }))),
      // Each of its values was checked to be text above.
      outputs: outputs as Record<string, string>,
    };
  }

  // Whether value is a turn as scriptFrom reads it: a list of { at, line }, line an object.
  private static isTurn(value: unknown): value is { at: number; line: object }[] {
    return (
      Array.isArray(value) &&
      value.every((message: unknown) => {
        if (typeof message !== 'object' || message === null || !('at' in message) || !('line' in message)) return false;
        return typeof message.at === 'number' && typeof message.line === 'object' && message.line !== null;
      })
    );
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
  // PrintingTurn): the rest of the turn comes, but for a denied tool call that the answer
  // stops Claude at (interrupt), as the app's denials do, where the turn ends as a stop
  // ends it.
  private answered(answer: AppAnswer) {
    const turn = this.turn;
    if (!turn?.waitsOn(answer.request_id)) return;
    if (MockClaudeCli.stopsClaude(answer)) this.endTurn(this.stoppedLines(turn));
    else if (turn.isPrinted()) this.endTurn([]);
    else turn.goOn();
  }

  // Whether the app's answer denies a tool call and stops Claude there.
  private static stopsClaude(answer: AppAnswer) {
    return answer.response?.behavior === 'deny' && answer.response.interrupt === true;
  }

  // Ends the turn under way with lines, a moment from now, then starts on the next
  // message.
  private endTurn(lines: object[]) {
    this.turn = null;
    this.printSoon(lines, () => this.next());
  }

  // Answers the app's control request with the ID id (request), as claude does: with the
  // settings it applies; with what a command in the background printed, when its script
  // says (see MockScript); by switching permission modes, and saying so; by stopping the
  // turn under way (see stop); or else by saying it did as asked.
  private answer(id: string, request: ControlRequest) {
    if (request.subtype === 'interrupt') {
      this.stop(id, request.cancel_queued === true);
      return;
    }
    const lines: object[] = [];
    const output = this.outputOf(request.task_id);
    if (request.subtype === 'get_settings') {
      lines.push(MockClaudeCli.success(id, { applied: { model: MockClaudeCli.MODEL, effort: MockClaudeCli.EFFORT } }));
    } else if (request.subtype === 'get_task_output' && output !== undefined) {
      lines.push(MockClaudeCli.success(id, { output, total_bytes: Buffer.byteLength(output), truncated: false }));
    } else if (request.subtype === 'set_permission_mode') {
      this.mode = request.mode ?? this.mode;
      lines.push(
        MockClaudeCli.success(id, { mode: this.mode }),
        this.ofSession({ type: 'system', subtype: 'status', status: null, permissionMode: this.mode }),
      );
    } else lines.push(MockClaudeCli.success(id, {}));
    this.printSoon(lines);
  }

  // What the command in the background with the task ID taskId printed, when its script
  // says (see MockScript), or undefined.
  private outputOf(taskId: string | undefined) {
    return taskId !== undefined && Object.hasOwn(this.outputs, taskId) ? this.outputs[taskId] : undefined;
  }

  // Stops the turn under way, as claude does when the app asks it to (see interrupt in
  // tabClaude.main.ts): a turn that hasn't opened yet opens (see OPENING), and the turn
  // ends with the stop, in an error. The messages it hasn't started on go next, unless
  // cancelQueued drops them.
  private stop(id: string, cancelQueued: boolean) {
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
    const lines = [...this.opening(message), ...(this.isSignedIn() ? this.turns.next() : MockClaudeCli.SIGNED_OUT)];
    this.turn = new PrintingTurn(lines, (line) => this.play(line), () => this.turnPrinted());
  }

  // Prints a line of the turn under way (message), as claude prints each, unless it's the
  // stand-in's own { type: 'exit', code }, which has it exit there with code instead, as
  // claude does when it fails: the turn stops, and nothing more is printed.
  private play(message: object) {
    const code = MockClaudeCli.exitCode(message);
    if (code === undefined) {
      this.print(this.ofSession(message));
      return;
    }
    this.turn?.stop();
    this.turn = null;
    this.queue.splice(0);
    this.exit(code);
  }

  // The code a line of a turn (message) has the stand-in exit with, when it's
  // { type: 'exit', code }, or undefined.
  private static exitCode(message: object) {
    if (!('type' in message) || message.type !== 'exit' || !('code' in message)) return undefined;
    return typeof message.code === 'number' ? message.code : undefined;
  }

  // The lines a turn for message opens with, at the times claude printed them: its start,
  // and its echo of the message.
  private opening(message: AppMessage): MockMessage[] {
    const start = { type: 'system', subtype: 'init', cwd: this.cwd, model: MockClaudeCli.MODEL, permissionMode: this.mode };
    const echo = { type: 'user', message: { role: 'user', content: message.content }, parent_tool_use_id: null, uuid: message.uuid, isReplay: true };
    return [
      { at: MockClaudeCli.INIT_AT, line: JSON.stringify(start) },
      { at: MockClaudeCli.ECHO_AT, line: JSON.stringify(echo) },
    ];
  }

  // Ends the turn under way, which has printed its last line, and starts on the next
  // message.
  private turnPrinted() {
    this.turn = null;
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
