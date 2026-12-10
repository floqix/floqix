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

test('a message is answered with the messages, each at its time, after the turn opens', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, ['--permission-mode', 'acceptEdits']);
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));

  const times = [MockClaudeCli.INIT_AT, MockClaudeCli.ECHO_AT, ...MockClaudeCli.MESSAGES.map((message) => message.at)];
  let now = 0;
  for (const [index, at] of times.entries()) {
    tick(at - 1 - now);
    assert.equal(printed.length, index, `line ${index + 1} came before ${at} ms`);
    tick(1);
    assert.equal(printed.length, index + 1, `line ${index + 1} didn't come at ${at} ms`);
    now = at;
  }
  tick(60_000);
  assert.equal(printed.length, TURN_LINES, 'more came after the turn');

  const [opening, echo, ...messages] = printed;
  const session = opening.session_id;
  assert.equal(typeof session, 'string');
  assert.deepEqual(withoutIds(opening), {
    type: 'system',
    subtype: 'init',
    cwd: '/project',
    model: MockClaudeCli.MODEL,
    permissionMode: 'acceptEdits',
  });
  assert.deepEqual(echo, {
    type: 'user',
    message: { role: 'user', content: 'Sum up notes.txt' },
    parent_tool_use_id: null,
    uuid: FIRST,
    isReplay: true,
    session_id: session,
  });
  assert.deepEqual(messages.map(withoutIds), MockClaudeCli.MESSAGES.map((message) => JSON.parse(message.line)));
  assert.ok(printed.every((line) => line.session_id === session));
  assert.equal(new Set(printed.map((line) => line.uuid)).size, TURN_LINES, 'two lines have the same ID');
  assert.equal(messages.at(-1)?.type, 'result');
});

test("the app's control requests are answered as claude answers them, a moment later", async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t);
  cli.write(controlLine('settings', { subtype: 'get_settings' }));
  cli.write(controlLine('mode-1', { subtype: 'set_permission_mode', mode: 'acceptEdits' }));
  cli.write(controlLine('stop-1', { subtype: 'stop_task', task_id: 'task-1' }));
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  assert.equal(printed.length, 0, 'it answered while the app was still writing');
  await settle();
  assert.deepEqual(printed.map(withoutIds), [
    { type: 'control_response', response: { subtype: 'success', request_id: 'settings', response: { applied: { model: MockClaudeCli.MODEL, effort: MockClaudeCli.EFFORT } } } },
    { type: 'control_response', response: { subtype: 'success', request_id: 'mode-1', response: { mode: 'acceptEdits' } } },
    { type: 'system', subtype: 'status', status: null, permissionMode: 'acceptEdits' },
    { type: 'control_response', response: { subtype: 'success', request_id: 'stop-1', response: {} } },
    { type: 'control_response', response: { subtype: 'success', request_id: 'interrupt', response: { still_queued: [] } } },
  ]);

  // The next turn opens in the mode it switched to.
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(MockClaudeCli.INIT_AT);
  assert.equal(printed.at(-1)?.permissionMode, 'acceptEdits');
});

test('a stop ends the turn under way at once, in an error, opening it first if it had not', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t);
  cli.write(messageLine(FIRST, 'Sum up notes.txt'));
  tick(MockClaudeCli.INIT_AT);
  cli.write(controlLine('interrupt', { subtype: 'interrupt' }));
  await settle();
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
  assert.equal(printed[2].uuid, FIRST);
  assert.equal(printed[4].is_error, true);
  tick(60_000);
  assert.equal(printed.length, 5, 'the rest of the turn came after the stop');
});

test('a message written while it works waits its turn, and it exits once its stdin closes and it has answered', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, ended, tick } = start(t);
  cli.write(messageLine(FIRST, 'First'));
  tick(100);
  cli.write(messageLine(SECOND, 'Second'));
  cli.end();
  cli.write(messageLine('5d2a8c4e-3f1b-4a6d-8e9c-7b0d2f4a6c44', 'Written after stdin closed'));

  tick(TURN_ENDS_AT - 100);
  await settle();
  assert.equal(printed.length, TURN_LINES);
  assert.deepEqual(ended, [], 'it exited with a message left');
  tick(TURN_ENDS_AT);
  await settle();
  assert.equal(printed.length, 2 * TURN_LINES);
  assert.deepEqual(
    printed.filter((line) => line.isReplay).map((line) => line.uuid),
    [FIRST, SECOND],
  );
  assert.deepEqual(ended, [{ code: 0, signal: null }]);
});

test('it goes on in the session --resume names, and in a new one for a fork', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const resumed = start(t, ['--resume', SESSION]);
  const forked = start(t, ['--resume', SESSION, '--fork-session', '--resume-session-at', FIRST]);
  resumed.cli.write(messageLine(FIRST, 'First'));
  forked.cli.write(messageLine(SECOND, 'Second'));
  t.mock.timers.tick(MockClaudeCli.INIT_AT);
  assert.equal(resumed.printed[0].session_id, SESSION);
  assert.notEqual(forked.printed[0].session_id, SESSION);
});
