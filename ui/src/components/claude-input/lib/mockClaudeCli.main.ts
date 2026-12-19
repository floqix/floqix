// Runs in the main process (see the top of main.ts): a stand-in for claude that calls no
// model, which each chat works with in an app started with --mock-claude (see
// launchClaude in ClaudeInput.main.ts), so the chat can be tried and checked at no cost.
// It reads what the app writes as claude does, and answers every message with the same
// turn: it opens the turn as claude does (see OPENING), then prints its messages
// (MESSAGES, unless it's given others), each at its time and as one whole line, as claude
// prints them. It answers the app's control requests as claude does, and a stop ends the
// turn under way as claude ends it. It needs nothing of Electron's, so the tests beside it
// can load it.
import crypto from 'node:crypto';
import { ClaudeCli } from './claudeCli.main.ts';
import type { MockMessage } from './interfaces/MockMessage.main.ts';

// What one of the app's control requests asks, by its subtype, such as get_settings,
// set_permission_mode (with mode) or interrupt (with cancel_queued).
type ControlRequest = { subtype?: string; mode?: string; cancel_queued?: boolean };

// A line the app writes to claude's stdin (see ClaudeInput.main.ts), with the fields read
// here: a message (type 'user'), with its ID and content, or a control request, with its
// ID and what it asks.
type AppLine = {
  type?: string;
  uuid?: string;
  message?: { content?: unknown };
  request_id?: string;
  request?: ControlRequest;
};

// A turn under way: its lines, opening first (see OPENING), each with whether it has been
// printed, and the timers that print them.
type Turn = { lines: { line: string; printed: boolean }[]; timers: NodeJS.Timeout[] };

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

  private readonly messages: MockMessage[];
  private readonly cwd: string;
  private readonly session: string;
  // Its permission mode, as claude names it.
  private mode: string;
  // What the app has written since its last whole line.
  private partial = '';
  // The messages it hasn't started on, the next first: each one's ID and content.
  private readonly queue: { uuid: string; content: unknown }[] = [];
  // The turn under way, or null between turns.
  private turn: Turn | null = null;
  // Whether the app has closed its stdin, and whether it has exited.
  private ending = false;
  private exited = false;

  // A claude started with args, as launchClaude starts one, in the folder cwd, or where
  // the app was started when it's undefined, which answers every message with messages.
  constructor(args: string[], cwd: string | undefined, messages: MockMessage[] = MockClaudeCli.MESSAGES) {
    super();
    this.messages = messages;
    this.cwd = cwd ?? process.cwd();
    this.session = MockClaudeCli.sessionOf(args);
    this.mode = MockClaudeCli.modeOf(args);
  }

  write(text: string) {
    if (this.ending) return;
    const lines = (this.partial + text).split('\n');
    this.partial = lines.pop() ?? '';
    for (const line of lines) this.read(line);
  }

  end() {
    if (this.ending) return;
    this.ending = true;
    this.next();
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

  // Takes in a line the app wrote: a message waits its turn, and a control request is
  // answered. Anything else, such as the app's answer to a request, is left alone, as this
  // makes none.
  private read(line: string) {
    let message: AppLine;
    try {
      // The app writes stream-json, with the fields AppLine names.
      message = JSON.parse(line);
    } catch {
      return;
    }
    if (message.type === 'user') {
      this.queue.push({ uuid: message.uuid ?? crypto.randomUUID(), content: message.message?.content });
      this.next();
    } else if (message.type === 'control_request' && typeof message.request_id === 'string') {
      this.answer(message.request_id, message.request ?? {});
    }
  }

  // Answers the app's control request with the ID id (request), as claude does: with the
  // settings it applies; by switching permission modes, and saying so; by stopping the
  // turn under way (see stop); or else by saying it did as asked.
  private answer(id: string, request: ControlRequest) {
    if (request.subtype === 'interrupt') {
      this.stop(id, request.cancel_queued === true);
      return;
    }
    const lines: object[] = [];
    if (request.subtype === 'get_settings') {
      lines.push(MockClaudeCli.success(id, { applied: { model: MockClaudeCli.MODEL, effort: MockClaudeCli.EFFORT } }));
    } else if (request.subtype === 'set_permission_mode') {
      this.mode = request.mode ?? this.mode;
      lines.push(
        MockClaudeCli.success(id, { mode: this.mode }),
        this.ofSession({ type: 'system', subtype: 'status', status: null, permissionMode: this.mode }),
      );
    } else lines.push(MockClaudeCli.success(id, {}));
    this.printSoon(lines);
  }

  // Stops the turn under way, as claude does when the app asks it to (see interrupt in
  // ClaudeInput.main.ts): a turn that hasn't opened yet opens (see OPENING), and the turn
  // ends with the stop, in an error. The messages it hasn't started on go next, unless
  // cancelQueued drops them.
  private stop(id: string, cancelQueued: boolean) {
    if (cancelQueued) this.queue.splice(0);
    const lines: object[] = [MockClaudeCli.success(id, { still_queued: this.queue.map((message) => message.uuid) })];
    const turn = this.turn;
    if (turn) {
      for (const timer of turn.timers) clearTimeout(timer);
      this.turn = null;
      const unopened = turn.lines.slice(0, MockClaudeCli.OPENING).filter((each) => !each.printed);
      lines.push(
        ...unopened.map((each) => this.ofSession(JSON.parse(each.line))),
        this.ofSession({
          type: 'user',
          message: { role: 'user', content: [{ type: 'text', text: '[Request interrupted by user]' }] },
          parent_tool_use_id: null,
        }),
        this.ofSession({ type: 'result', subtype: 'error_during_execution', is_error: true, num_turns: 0, permission_denials: [] }),
      );
    }
    this.printSoon(lines, () => this.next());
  }

  // Starts on the next message once no turn is under way, or exits once the app has
  // closed its stdin and no message is left.
  private next() {
    if (this.turn) return;
    if (this.queue.length > 0) this.startTurn();
    else if (this.ending) this.exit();
  }

  // Starts a turn for the next message: it opens it, with its start and its echo of the
  // message, and prints the messages it answers with, each line at its time from now.
  private startTurn() {
    const message = this.queue.shift();
    if (!message) return;
    const start = { type: 'system', subtype: 'init', cwd: this.cwd, model: MockClaudeCli.MODEL, permissionMode: this.mode };
    const echo = { type: 'user', message: { role: 'user', content: message.content }, parent_tool_use_id: null, uuid: message.uuid, isReplay: true };
    const lines = [{ at: MockClaudeCli.INIT_AT, line: JSON.stringify(start) }, { at: MockClaudeCli.ECHO_AT, line: JSON.stringify(echo) }, ...this.messages];
    const turn: Turn = { lines: lines.map(({ line }) => ({ line, printed: false })), timers: [] };
    turn.timers = lines.map(({ at }, index) => setTimeout(() => this.printLine(turn, index), Math.max(0, at)));
    this.turn = turn;
  }

  // Prints the line of the turn with that index, and ends the turn once every line of it
  // has been printed.
  private printLine(turn: Turn, index: number) {
    const entry = turn.lines[index];
    entry.printed = true;
    this.print(this.ofSession(JSON.parse(entry.line)));
    if (this.turn !== turn || !turn.lines.every((each) => each.printed)) return;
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

  // Exits, as claude does once its stdin has closed and it has done what it was told, a
  // moment later, as a process's end comes after what it printed.
  private exit() {
    if (this.exited) return;
    this.exited = true;
    setImmediate(() => this.emit('close', 0, null));
  }
}
