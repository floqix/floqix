// Tests for the mock claude that each chat works with in an app started with
// --mock-claude (mockClaudeCli.main.ts). npm test runs them. They move its clock on by
// hand (t.mock.timers), its timers and Date.now() together, from 0, so a turn takes no time
// at all. What it does a moment later, as claude would (setImmediate), happens for real once
// a test lets it (see settle): Node's mock clock runs a timer twice when it starts one due at
// the same moment.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { MockClaudeAccount } from '../../mockClaudeAccount.main.ts';
import type { MockMessage } from './interfaces/MockMessage.main.ts';
import type { PrintedLine } from './interfaces/PrintedLine.main.ts';
import type { MockScript } from './interfaces/MockScript.main.ts';
import { MockClaudeCli } from './mockClaudeCli.main.ts';
import { RecordedTurns } from './recordedTurns.main.ts';
import { RecordingMockClaudeCli } from './recordingMockClaudeCli.main.ts';

const FIRST = '0b5e7a52-61a4-4b8e-9d3b-0d8f4a3e2c11';
const SECOND = '7f3c9d10-2e4b-4c6a-8b1d-5a9e0f6c3b22';
const SESSION = 'c4d8e2f6-1a3b-4c5d-9e7f-2b4d6f8a0c33';

// When the last of a turn's lines comes, the turn's result, and how many lines a turn
// prints in all: its start, its echo of the message, and the messages.
const TURN_ENDS_AT = Math.max(...RecordedTurns.MESSAGES.map((message) => message.at));
const TURN_LINES = 2 + RecordedTurns.MESSAGES.length;

// What the app writes for a message (see messageLine in tabClaude.main.ts).
function messageLine(uuid: string, content: string) {
  return `${JSON.stringify({ type: 'user', uuid, session_id: '', parent_tool_use_id: null, message: { role: 'user', content } })}\n`;
}

// What the app writes for a control request (see ControlRequests.line in
// controlRequests.main.ts).
function controlLine(id: string, request: object) {
  return `${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`;
}

// A line it printed without the IDs it gives each line of the session.
function withoutIds({ uuid, session_id, ...rest }: PrintedLine) {
  return rest;
}

// The models that the messages of Claude's it printed name, in order.
function writers(printed: PrintedLine[]) {
  // Each of Claude's messages names the model that wrote it, or none.
  return printed.filter((line) => line.type === 'assistant').map((line) => (line.message as { model?: string }).model);
}

// Lets what it does a moment later happen.
function settle() {
  return new Promise((resolve) => setImmediate(resolve));
}

// Writes the app's control requests to cli, one after another: for claude's settings, to
// switch to acceptEdits, to stop a task, and to stop the turn.
function writeRequests(cli: MockClaudeCli) {
  cli.write(controlLine('settings', { subtype: 'get_settings' }));
  cli.write(controlLine('mode-1', { subtype: 'set_permission_mode', mode: 'acceptEdits' }));
  cli.write(controlLine('stop-1', { subtype: 'stop_task', task_id: 'task-1' }));
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
}

// A mock claude on a turn for a message, which has opened with its start but not yet
// echoed the message. Its clock moves only when the test t moves it.
function turnUnderWay(t: TestContext) {
  const cli = new RecordingMockClaudeCli();
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(MockClaudeCli.INIT_AT);
  return cli;
}

// A mock claude written a message, then another while it works on the first, then the end
// of its stdin, then a message after that. Its clock moves only when the test t moves it.
function writtenWhileItWorks(t: TestContext) {
  const cli = new RecordingMockClaudeCli();
  cli.write(messageLine(FIRST, 'First'));
  t.mock.timers.tick(100);
  cli.write(messageLine(SECOND, 'Second'));
  cli.end();
  cli.write(messageLine('5d2a8c4e-3f1b-4a6d-8e9c-7b0d2f4a6c44', 'Written after stdin closed'));
  return cli;
}

test('each line of a turn comes at its time', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);
  const times = [MockClaudeCli.INIT_AT, MockClaudeCli.ECHO_AT, ...RecordedTurns.MESSAGES.map((message) => message.at)];

  // When
  // How many lines have come a millisecond before each line's time, and at it.
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  const counts: number[][] = [];
  for (const at of times) {
    t.mock.timers.tick(at - 1 - Date.now());
    const before = cli.printed.length;
    t.mock.timers.tick(1);
    counts.push([before, cli.printed.length]);
  }

  // Then
  assert.deepEqual(
    counts,
    times.map((_, index) => [index, index + 1]),
  );
});

test('nothing more comes once a turn has ended', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // When
  t.mock.timers.tick(60_000);

  // Then
  assert.equal(cli.printed.length, TURN_LINES);
});

test('a turn opens in the folder, model and permission mode it was started with, in a session', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // Then
  // The session's ID changes from run to run, so only its type is checked.
  const [opening] = cli.printed;
  const expected = { type: 'system', subtype: 'init', cwd: '/project', model: RecordedTurns.MODEL, permissionMode: 'acceptEdits', session: 'string' };
  assert.deepEqual({ ...withoutIds(opening), session: typeof opening.session_id }, expected);
});

test('a turn echoes the message it answers', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // Then
  const [opening, echo] = cli.printed;
  const expected = {
    type: 'user',
    message: { role: 'user', content: 'Sum up notes.txt' },
    parent_tool_use_id: null,
    uuid: FIRST,
    isReplay: true,
    session_id: opening.session_id,
  };
  assert.deepEqual(echo, expected);
});

test('a message is answered with the messages, after the turn opens', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // Then
  const [, , ...messages] = cli.printed;
  const asPrinted = RecordedTurns.MESSAGES.map((message) => JSON.parse(message.line)).map((line) =>
    line.type === 'assistant' ? { ...line, message: { model: RecordedTurns.MODEL, ...line.message } } : line,
  );
  assert.deepEqual(messages.map(withoutIds), asPrinted);
});

test("Claude's messages name the model it works with", (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--model', 'sonnet'], { turns: [saying('One', 2000)], outputs: {} });

  // When
  cli.write(messageLine(FIRST, 'First'));
  t.mock.timers.tick(2000);

  // Then
  assert.deepEqual(writers(cli.printed), ['claude-sonnet-5-5']);
});

test('a message whose turn names another model, as one that claude has fallen back to, keeps it', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const message = { model: 'claude-opus-4-8', role: 'assistant', content: [{ type: 'text', text: 'One' }] };
  const turn: MockMessage[] = [{ at: 1800, line: JSON.stringify({ type: 'assistant', message, parent_tool_use_id: null }) }];
  const cli = new RecordingMockClaudeCli([], { turns: [turn], outputs: {} });

  // When
  cli.write(messageLine(FIRST, 'First'));
  t.mock.timers.tick(2000);

  // Then
  assert.deepEqual(writers(cli.printed), ['claude-opus-4-8']);
});

test('every line of a turn is in the session it opened in', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // Then
  const [opening] = cli.printed;
  assert.deepEqual(
    cli.printed.filter((line) => line.session_id !== opening.session_id),
    [],
  );
});

test('every line of a turn has an ID of its own', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // Then
  assert.equal(new Set(cli.printed.map((line) => line.uuid)).size, TURN_LINES);
});

test('a turn ends with its result', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(TURN_ENDS_AT);

  // Then
  const [, , ...messages] = cli.printed;
  assert.equal(messages.at(-1)?.type, 'result');
});

test("the app's control requests are answered as claude answers them", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli();

  // When
  writeRequests(cli);
  await settle();

  // Then
  assert.deepEqual(cli.printed.map(withoutIds), [
    { type: 'control_response', response: { subtype: 'success', request_id: 'settings', response: { effective: {}, sources: [], applied: { model: RecordedTurns.MODEL, effort: MockClaudeCli.EFFORT } } } },
    { type: 'control_response', response: { subtype: 'success', request_id: 'mode-1', response: { mode: 'acceptEdits' } } },
    { type: 'system', subtype: 'status', status: null, permissionMode: 'acceptEdits' },
    { type: 'control_response', response: { subtype: 'success', request_id: 'stop-1', response: {} } },
    { type: 'control_response', response: { subtype: 'success', request_id: 'interrupt', response: { still_queued: [] } } },
  ]);
});

test("the app's control requests are answered a moment after it writes them, not while it does", (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli();

  // When
  writeRequests(cli);

  // Then
  assert.equal(cli.printed.length, 0);
});

test('the next turn opens in the permission mode the app switched to', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli();
  writeRequests(cli);
  await settle();

  // When
  // The next turn opens in the mode it switched to.
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  t.mock.timers.tick(MockClaudeCli.INIT_AT);

  // Then
  assert.equal(cli.printed.at(-1)?.permissionMode, 'acceptEdits');
});

test('the model and effort level the app switches to are those it then says it applies, the model by its ID, whatever CLAUDE_CODE_EFFORT_LEVEL set before the app emptied it', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--settings', '{ "env": { "CLAUDE_CODE_EFFORT_LEVEL": "high" } }']);
  cli.write(controlLine('model', { subtype: 'set_model', model: 'sonnet' }));
  cli.write(controlLine('effort', { subtype: 'apply_flag_settings', settings: { env: { CLAUDE_CODE_EFFORT_LEVEL: '' }, effortLevel: 'low' } }));

  // When
  cli.write(controlLine('settings', { subtype: 'get_settings' }));
  await settle();

  // Then
  const answer = { type: 'control_response', response: { subtype: 'success', request_id: 'settings', response: { effective: {}, sources: [], applied: { model: 'claude-sonnet-5-5', effort: 'low' } } } };
  assert.deepEqual(cli.printed.map(withoutIds).at(-1), answer);
});

test('a stop ends the turn under way at once, opening it first if it had not', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = turnUnderWay(t);

  // When
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // Then
  assert.deepEqual(
    cli.printed.map((line) => [line.type, line.subtype ?? (line.isReplay ? 'echo' : undefined)]),
    [
      ['system', 'init'],
      ['control_response', undefined],
      ['user', 'echo'],
      ['user', undefined],
      ['result', 'error_during_execution'],
    ],
  );
});

test('a stop that opens the turn echoes the message the turn was for', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = turnUnderWay(t);

  // When
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // Then
  assert.equal(cli.printed[2].uuid, FIRST);
});

test('a stop ends the turn in an error', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = turnUnderWay(t);

  // When
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // Then
  assert.equal(cli.printed[4].is_error, true);
});

test('nothing more of a turn comes after a stop', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = turnUnderWay(t);
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // When
  t.mock.timers.tick(60_000);

  // Then
  assert.equal(cli.printed.length, 5);
});

test('a message written while it works waits its turn', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = writtenWhileItWorks(t);

  // When
  t.mock.timers.tick(TURN_ENDS_AT - 100);
  await settle();

  // Then
  assert.equal(cli.printed.length, TURN_LINES);
});

test('it does not exit while a message waits its turn', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = writtenWhileItWorks(t);

  // When
  t.mock.timers.tick(TURN_ENDS_AT - 100);
  await settle();

  // Then
  assert.deepEqual(cli.ended, []);
});

test('a message that waited its turn is answered once the turn before has ended', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = writtenWhileItWorks(t);
  t.mock.timers.tick(TURN_ENDS_AT - 100);
  await settle();

  // When
  t.mock.timers.tick(TURN_ENDS_AT);
  await settle();

  // Then
  assert.equal(cli.printed.length, 2 * TURN_LINES);
});

test('messages are answered in the order they were written', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = writtenWhileItWorks(t);
  t.mock.timers.tick(TURN_ENDS_AT - 100);
  await settle();

  // When
  t.mock.timers.tick(TURN_ENDS_AT);
  await settle();

  // Then
  assert.deepEqual(
    cli.printed.filter((line) => line.isReplay).map((line) => line.uuid),
    [FIRST, SECOND],
  );
});

test('it exits once its stdin closes and it has answered', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = writtenWhileItWorks(t);
  t.mock.timers.tick(TURN_ENDS_AT - 100);
  await settle();

  // When
  t.mock.timers.tick(TURN_ENDS_AT);
  await settle();

  // Then
  assert.deepEqual(cli.ended, [{ code: 0, signal: null }]);
});

test('it goes on in the session --resume names', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--resume', SESSION]);

  // When
  cli.write(messageLine(FIRST, 'First'));
  t.mock.timers.tick(MockClaudeCli.INIT_AT);

  // Then
  assert.equal(cli.printed[0].session_id, SESSION);
});

test('it goes on in a new session for a fork', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli(['--resume', SESSION, '--fork-session', '--resume-session-at', FIRST]);

  // When
  cli.write(messageLine(SECOND, 'Second'));
  t.mock.timers.tick(MockClaudeCli.INIT_AT);

  // Then
  assert.notEqual(cli.printed[0].session_id, SESSION);
});

// ---- Turns it's given ---------------------------------------------------------------------

// A turn that says text, as Claude's reply, at the time at, then ends at the same time.
function saying(text: string, at: number): MockMessage[] {
  return [
    { at, line: JSON.stringify({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] }, parent_tool_use_id: null }) },
    { at, line: JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: text, permission_denials: [] }) },
  ];
}

// The replies it printed, in order: the results of the turns that weren't stopped.
function replies(printed: PrintedLine[]) {
  return printed.filter((line) => line.type === 'result' && line.is_error === false).map((line) => line.result);
}

// The app's answer to claude's request with the ID id, as a line on claude's stdin (see
// ClaudeClient.answerPermission).
function answerLine(id: string, response: object) {
  return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response } })}\n`;
}

test('given turns, it answers each message with the next, and every message after the last with the last', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli([], { turns: [saying('One', 2000), saying('Two', 2000)], outputs: {} });
  cli.write(messageLine(FIRST, 'First'));
  cli.write(messageLine(SECOND, 'Second'));
  cli.write(messageLine('5d2a8c4e-3f1b-4a6d-8e9c-7b0d2f4a6c44', 'Third'));

  // When
  // A turn at a time, as Node's mock clock sets a timer started during a tick from the
  // tick's end.
  t.mock.timers.tick(2000);
  t.mock.timers.tick(2000);
  t.mock.timers.tick(2000);

  // Then
  assert.deepEqual(replies(cli.printed), ['One', 'Two', 'Two']);
});

test("while Claude isn't signed in, each message is told so, and once it is, the next gets the first turn", (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const account = new MockClaudeAccount();
  const cli = new RecordingMockClaudeCli([], { turns: [saying('One', 2000), saying('Two', 2000)], outputs: {} }, account);
  cli.write(messageLine(FIRST, 'First'));
  t.mock.timers.tick(2000);

  // When
  account.signIn();
  cli.write(messageLine(SECOND, 'Second'));
  t.mock.timers.tick(2000);

  // Then
  const results = cli.printed.filter((line) => line.type === 'result').map(({ is_error, result }) => ({ is_error, result }));
  assert.deepEqual(results, [
    { is_error: true, result: 'Not logged in · Please run /login' },
    { is_error: false, result: 'One' },
  ]);
});

test("Claude is signed out from a turn on that says its sign-in doesn't work, as claude removes it", (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const account = MockClaudeAccount.signedIn();
  const failing: MockMessage[] = [{ at: 1800, line: JSON.stringify({ type: 'assistant', message: { content: [] }, error: 'authentication_failed' }) }];
  const cli = new RecordingMockClaudeCli([], { turns: [failing], outputs: {} }, account);

  // When
  cli.write(messageLine(FIRST, 'First'));
  t.mock.timers.tick(2000);

  // Then
  assert.equal(account.isSignedIn(), false);
});

test('a turn that prints what /effort low printed switches it to low, as claude does once it has run it', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const ranCommand = { type: 'assistant', local_command_run: { command: 'effort', args: 'low' }, message: { role: 'assistant', content: [] }, parent_tool_use_id: null };
  const turn: MockMessage[] = [{ at: 1800, line: JSON.stringify(ranCommand) }, ...saying('Set effort level to low', 1800)];
  const cli = new RecordingMockClaudeCli([], { turns: [turn], outputs: {} });
  cli.write(messageLine(FIRST, '/effort low'));
  t.mock.timers.tick(2000);

  // When
  cli.write(controlLine('settings', { subtype: 'get_settings' }));
  await settle();

  // Then
  const answer = { type: 'control_response', response: { subtype: 'success', request_id: 'settings', response: { effective: {}, sources: [], applied: { model: RecordedTurns.MODEL, effort: 'low' } } } };
  assert.deepEqual(cli.printed.map(withoutIds).at(-1), answer);
});

test('it offers the models its script says when it initializes', async () => {
  // Given
  const models = [{ value: 'opus', displayName: 'Opus', resolvedModel: 'claude-opus-5-5' }];
  const cli = new RecordingMockClaudeCli([], { turns: [saying('One', 2000)], outputs: {}, models });

  // When
  cli.write(controlLine('start', { subtype: 'initialize' }));
  await settle();

  // Then
  // The answer to the control request holds what claude offers, among it the models.
  const { response } = cli.printed.at(0)?.response as { response: { models?: object[] } };
  assert.deepEqual(response.models, models);
});

// A turn that answers at 2000, then has the mock exit with code 1 at 3000, as claude
// does when it fails, before a reply at 4000 that never comes.
const FAILING: MockMessage[] = [
  ...saying('Started the dev server.', 2000),
  { at: 3000, line: JSON.stringify({ type: 'exit', code: 1 }) },
  ...saying('Never said.', 4000),
];

// A mock claude that does as script says, whose clock has moved past its whole turn, the
// exit and all. Its clock moves only when the test t moves it.
async function failed(t: TestContext, script: MockScript) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli([], script);
  cli.write(messageLine(FIRST, 'Start the dev server'));
  t.mock.timers.tick(3000);
  t.mock.timers.tick(1000);
  await settle();
  return cli;
}

test("a turn's exit line has it exit there with its code, as claude does when it fails", async (t) => {
  // Given
  const script = { turns: [FAILING], outputs: {} };

  // When
  const cli = await failed(t, script);

  // Then
  assert.deepEqual(cli.ended, [{ code: 1, signal: null }]);
});

test("nothing of a turn comes after its exit line, which isn't printed itself", async (t) => {
  // Given
  const script = { turns: [FAILING], outputs: {} };

  // When
  const cli = await failed(t, script);

  // Then
  assert.deepEqual(replies(cli.printed), ['Started the dev server.']);
});

// A turn in which Claude asks the app before it edits a file, then answers once allowed.
const ASKING: MockMessage[] = [
  {
    at: 1800,
    line: JSON.stringify({
      type: 'control_request',
      request_id: 'ask-1',
      request: { subtype: 'can_use_tool', tool_name: 'Edit', input: { file_path: 'notes.txt', old_string: 'two', new_string: '2' } },
    }),
  },
  ...saying('Edited.', 2500),
];

// A mock claude answering with ASKING, whose clock has moved on to the request in it,
// which it has printed. Its clock moves only when the test t moves it.
function asked(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli([], { turns: [ASKING], outputs: {} });
  cli.write(messageLine(FIRST, 'Edit notes.txt'));
  t.mock.timers.tick(1800);
  return cli;
}

test("a request of claude's holds the rest of its turn while the app doesn't answer it", (t) => {
  // Given
  const cli = asked(t);

  // When
  t.mock.timers.tick(60_000);

  // Then
  assert.deepEqual(replies(cli.printed), []);
});

test("the app's answer to another request leaves the turn waiting", (t) => {
  // Given
  const cli = asked(t);

  // When
  cli.write(answerLine('other', { behavior: 'allow', updatedInput: {} }));
  t.mock.timers.tick(60_000);

  // Then
  assert.deepEqual(replies(cli.printed), []);
});

test("the rest of the turn comes as long after the app's answer as it came after the request", (t) => {
  // Given
  const cli = asked(t);
  cli.write(answerLine('ask-1', { behavior: 'allow', updatedInput: {} }));

  // When
  t.mock.timers.tick(699);
  const sooner = replies(cli.printed);
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual({ sooner, then: replies(cli.printed) }, { sooner: [], then: ['Edited.'] });
});

test('an answer the app gives as it reads the request, as for a call allowed already, lets the turn go on', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const cli = new RecordingMockClaudeCli([], { turns: [ASKING], outputs: {} });
  cli.on('stdout', (text) => {
    if (text.includes('"control_request"')) cli.write(answerLine('ask-1', { behavior: 'allow', updatedInput: {} }));
  });
  cli.write(messageLine(FIRST, 'Edit notes.txt'));

  // When
  // Node's mock clock sets a timer started during a tick from the tick's end, so this
  // ticks to the request first.
  t.mock.timers.tick(1800);
  t.mock.timers.tick(700);

  // Then
  assert.deepEqual(replies(cli.printed), ['Edited.']);
});

test('several requests at once hold the rest of the turn until the app has answered them all', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const second = { at: ASKING[0].at, line: ASKING[0].line.replace('ask-1', 'ask-2') };
  const cli = new RecordingMockClaudeCli([], { turns: [[second, ...ASKING]], outputs: {} });
  cli.write(messageLine(FIRST, 'Edit notes.txt'));
  t.mock.timers.tick(1800);
  cli.write(answerLine('ask-1', { behavior: 'allow', updatedInput: {} }));
  await settle();
  t.mock.timers.tick(60_000);
  const sooner = replies(cli.printed);

  // When
  cli.write(answerLine('ask-2', { behavior: 'allow', updatedInput: {} }));
  t.mock.timers.tick(700);

  // Then
  assert.deepEqual({ sooner, then: replies(cli.printed) }, { sooner: [], then: ['Edited.'] });
});

test('a denial that stops Claude there ends the turn as a stop does, and nothing more of it comes', async (t) => {
  // Given
  const cli = asked(t);

  // When
  cli.write(answerLine('ask-1', { behavior: 'deny', message: 'The user said no.', interrupt: true }));
  await settle();
  t.mock.timers.tick(60_000);

  // Then
  const ending = cli.printed.slice(-2).map((line) => [line.type, line.subtype]);
  const expected = [
    ['user', undefined],
    ['result', 'error_during_execution'],
  ];
  assert.deepEqual(ending, expected);
});

test("what a command in the background printed is given as claude gives it, when it's given", async () => {
  // Given
  const cli = new RecordingMockClaudeCli([], { turns: [saying('Started.', 2000)], outputs: { b1: 'Listening on port 3000\n' } });

  // When
  cli.write(controlLine('output-1', { subtype: 'get_task_output', task_id: 'b1' }));
  cli.write(controlLine('output-2', { subtype: 'get_task_output', task_id: 'b2' }));
  await settle();

  // Then
  // Each line it printed answers a control request, and holds its answer as claude's does.
  const answers = cli.printed.map((line) => (line.response as PrintedLine).response);
  assert.deepEqual(answers, [{ output: 'Listening on port 3000\n', total_bytes: 23, truncated: false }, {}]);
});
