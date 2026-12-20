// Tests for the stand-in for claude that each chat works with in an app started with
// --mock-claude (mockClaudeCli.main.ts). npm test runs them. They move its clock on by
// hand (t.mock.timers), so a turn takes no time at all. What it does a moment later, as
// claude would (setImmediate), happens for real once a test lets it (see settle):
// Node's mock clock runs a timer twice when it starts one due at the same moment.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { MockClaudeCli } from './mockClaudeCli.main.ts';

const FIRST = '0b5e7a52-61a4-4b8e-9d3b-0d8f4a3e2c11';
const SECOND = '7f3c9d10-2e4b-4c6a-8b1d-5a9e0f6c3b22';
const SESSION = 'c4d8e2f6-1a3b-4c5d-9e7f-2b4d6f8a0c33';

// When the last of a turn's lines comes, the turn's result, and how many lines a turn
// prints in all: its start, its echo of the message, and the messages.
const TURN_ENDS_AT = Math.max(...MockClaudeCli.MESSAGES.map((message) => message.at));
const TURN_LINES = 2 + MockClaudeCli.MESSAGES.length;

// What the app writes for a message (see messageLine in ClaudeInput.main.ts).
function messageLine(uuid: string, content: string) {
  return `${JSON.stringify({ type: 'user', uuid, session_id: '', parent_tool_use_id: null, message: { role: 'user', content } })}\n`;
}

// What the app writes for a control request (see controlLine in ClaudeInput.main.ts).
function controlLine(id: string, request: object) {
  return `${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`;
}

// A line it printed without the IDs it gives each line of the session.
function withoutIds({ uuid, session_id, ...rest }: Record<string, unknown>) {
  return rest;
}

// Lets what it does a moment later happen.
function settle() {
  return new Promise((resolve) => setImmediate(resolve));
}

// A mock claude started with args, in the folder /project, with what it prints, each
// line parsed, in the order it came, and how it ended, once it has. Its clock moves only
// when the test moves it (tick).
function start(t: TestContext, args: string[] = []) {
  const cli = new MockClaudeCli(args, '/project');
  const printed: Record<string, unknown>[] = [];
  const ended: { code: number | null; signal: NodeJS.Signals | null }[] = [];
  let partial = '';
  cli.on('stdout', (text) => {
    const lines = (partial + text).split('\n');
    partial = lines.pop() ?? '';
    for (const line of lines) printed.push(JSON.parse(line));
  });
  cli.on('close', (code, signal) => ended.push({ code, signal }));
  return { cli, printed, ended, tick: (ms: number) => t.mock.timers.tick(ms) };
}

// Writes the app's control requests to cli, one after another: for claude's settings, to
// switch to acceptEdits, to stop a task, and to stop the turn.
function writeRequests(cli: MockClaudeCli) {
  cli.write(controlLine('settings', { subtype: 'get_settings' }));
  cli.write(controlLine('mode-1', { subtype: 'set_permission_mode', mode: 'acceptEdits' }));
  cli.write(controlLine('stop-1', { subtype: 'stop_task', task_id: 'task-1' }));
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
}

// A mock claude (see start) on a turn for a message, which has opened with its start but
// not yet echoed the message.
function turnUnderWay(t: TestContext) {
  const started = start(t);
  started.cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  started.tick(MockClaudeCli.INIT_AT);
  return started;
}

// A mock claude (see start) written a message, then another while it works on the first,
// then the end of its stdin, then a message after that.
function writtenWhileItWorks(t: TestContext) {
  const started = start(t);
  started.cli.write(messageLine(FIRST, 'First'));
  started.tick(100);
  started.cli.write(messageLine(SECOND, 'Second'));
  started.cli.end();
  started.cli.write(messageLine('5d2a8c4e-3f1b-4a6d-8e9c-7b0d2f4a6c44', 'Written after stdin closed'));
  return started;
}

test('each line of a turn comes at its time', (t) => {
  // Given
  // Date too, as then Date.now() says how far the mock clock has moved on, from 0.
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);
  const times = [MockClaudeCli.INIT_AT, MockClaudeCli.ECHO_AT, ...MockClaudeCli.MESSAGES.map((message) => message.at)];

  // When
  // How many lines have come a millisecond before each line's time, and at it.
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  const counts: number[][] = [];
  for (const at of times) {
    tick(at - 1 - Date.now());
    const before = printed.length;
    tick(1);
    counts.push([before, printed.length]);
  }

  // Then
  assert.deepEqual(
    counts,
    times.map((_, index) => [index, index + 1]),
  );
});

test('nothing more comes once a turn has ended', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // When
  tick(60_000);

  // Then
  assert.equal(printed.length, TURN_LINES);
});

test('a turn opens in the folder, model and permission mode it was started with, in a session', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // Then
  // The session's ID changes from run to run, so only its type is checked.
  const [opening] = printed;
  const expected = { type: 'system', subtype: 'init', cwd: '/project', model: MockClaudeCli.MODEL, permissionMode: 'acceptEdits', session: 'string' };
  assert.deepEqual({ ...withoutIds(opening), session: typeof opening.session_id }, expected);
});

test('a turn echoes the message it answers', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // Then
  const [opening, echo] = printed;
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
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // Then
  const [, , ...messages] = printed;
  assert.deepEqual(
    messages.map(withoutIds),
    MockClaudeCli.MESSAGES.map((message) => JSON.parse(message.line)),
  );
});

test('every line of a turn is in the session it opened in', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // Then
  const [opening] = printed;
  assert.deepEqual(
    printed.filter((line) => line.session_id !== opening.session_id),
    [],
  );
});

test('every line of a turn has an ID of its own', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // Then
  assert.equal(new Set(printed.map((line) => line.uuid)).size, TURN_LINES);
});

test('a turn ends with its result', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);

  // When
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(TURN_ENDS_AT);

  // Then
  const [, , ...messages] = printed;
  assert.equal(messages.at(-1)?.type, 'result');
});

test("the app's control requests are answered as claude answers them", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed } = start(t);

  // When
  writeRequests(cli);
  await settle();

  // Then
  assert.deepEqual(printed.map(withoutIds), [
    { type: 'control_response', response: { subtype: 'success', request_id: 'settings', response: { applied: { model: MockClaudeCli.MODEL, effort: MockClaudeCli.EFFORT } } } },
    { type: 'control_response', response: { subtype: 'success', request_id: 'mode-1', response: { mode: 'acceptEdits' } } },
    { type: 'system', subtype: 'status', status: null, permissionMode: 'acceptEdits' },
    { type: 'control_response', response: { subtype: 'success', request_id: 'stop-1', response: {} } },
    { type: 'control_response', response: { subtype: 'success', request_id: 'interrupt', response: { still_queued: [] } } },
  ]);
});

test("the app's control requests are answered a moment after it writes them, not while it does", (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed } = start(t);

  // When
  writeRequests(cli);

  // Then
  assert.equal(printed.length, 0);
});

test('the next turn opens in the permission mode the app switched to', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t);
  writeRequests(cli);
  await settle();

  // When
  // The next turn opens in the mode it switched to.
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(MockClaudeCli.INIT_AT);

  // Then
  assert.equal(printed.at(-1)?.permissionMode, 'acceptEdits');
});

test('a stop ends the turn under way at once, opening it first if it had not', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed } = turnUnderWay(t);

  // When
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // Then
  assert.deepEqual(
    printed.map((line) => [line.type, line.subtype ?? (line.isReplay ? 'echo' : undefined)]),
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
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed } = turnUnderWay(t);

  // When
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // Then
  assert.equal(printed[2].uuid, FIRST);
});

test('a stop ends the turn in an error', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed } = turnUnderWay(t);

  // When
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // Then
  assert.equal(printed[4].is_error, true);
});

test('nothing more of a turn comes after a stop', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = turnUnderWay(t);
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();

  // When
  tick(60_000);

  // Then
  assert.equal(printed.length, 5);
});

test('a message written while it works waits its turn', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { printed, tick } = writtenWhileItWorks(t);

  // When
  tick(TURN_ENDS_AT - 100);
  await settle();

  // Then
  assert.equal(printed.length, TURN_LINES);
});

test('it does not exit while a message waits its turn', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ended, tick } = writtenWhileItWorks(t);

  // When
  tick(TURN_ENDS_AT - 100);
  await settle();

  // Then
  assert.deepEqual(ended, []);
});

test('a message that waited its turn is answered once the turn before has ended', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { printed, tick } = writtenWhileItWorks(t);
  tick(TURN_ENDS_AT - 100);
  await settle();

  // When
  tick(TURN_ENDS_AT);
  await settle();

  // Then
  assert.equal(printed.length, 2 * TURN_LINES);
});

test('messages are answered in the order they were written', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { printed, tick } = writtenWhileItWorks(t);
  tick(TURN_ENDS_AT - 100);
  await settle();

  // When
  tick(TURN_ENDS_AT);
  await settle();

  // Then
  assert.deepEqual(
    printed.filter((line) => line.isReplay).map((line) => line.uuid),
    [FIRST, SECOND],
  );
});

test('it exits once its stdin closes and it has answered', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { ended, tick } = writtenWhileItWorks(t);
  tick(TURN_ENDS_AT - 100);
  await settle();

  // When
  tick(TURN_ENDS_AT);
  await settle();

  // Then
  assert.deepEqual(ended, [{ code: 0, signal: null }]);
});

test('it goes on in the session --resume names', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--resume', SESSION]);

  // When
  cli.write(messageLine(FIRST, 'First'));
  tick(MockClaudeCli.INIT_AT);

  // Then
  assert.equal(printed[0].session_id, SESSION);
});

test('it goes on in a new session for a fork', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--resume', SESSION, '--fork-session', '--resume-session-at', FIRST]);

  // When
  cli.write(messageLine(SECOND, 'Second'));
  tick(MockClaudeCli.INIT_AT);

  // Then
  assert.notEqual(printed[0].session_id, SESSION);
});
