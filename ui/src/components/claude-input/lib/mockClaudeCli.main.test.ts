// Tests for the stand-in for claude that each chat works with in an app started with
// --mock-claude (mockClaudeCli.main.ts). npm test runs them. They move its clock on by
// hand (t.mock.timers), so a turn takes no time at all. What it does a moment later, as
// claude would (setImmediate), happens for real once a test lets it (see settle):
// Node's mock clock runs a timer twice when it starts one due at the same moment.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { MockClaudeCli } from './mockClaudeCli.main.ts';
import type { MockMessage } from './interfaces/MockMessage.main.ts';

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

// A mock claude started with args, in the folder /project, answering with turns, and
// with the commands' outputs, when given, with what it prints, each line parsed, in the
// order it came, and how it ended, once it has. Its clock moves only when the test moves
// it (tick).
function start(t: TestContext, args: string[] = [], turns?: MockMessage[][], outputs: Record<string, string> = {}) {
  const cli = new MockClaudeCli(args, '/project', turns && { turns, outputs });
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

// ---- Turns it's given ---------------------------------------------------------------------

// A turn that says text, as Claude's reply, at the time at, then ends at the same time.
function saying(text: string, at: number): MockMessage[] {
  return [
    { at, line: JSON.stringify({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] }, parent_tool_use_id: null }) },
    { at, line: JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: text, permission_denials: [] }) },
  ];
}

// The replies it printed, in order: the results of the turns that weren't stopped.
function replies(printed: Record<string, unknown>[]) {
  return printed.filter((line) => line.type === 'result' && line.is_error === false).map((line) => line.result);
}

// The app's answer to claude's request with the ID id, as a line on claude's stdin (see
// answerLine in claudePermissions.main.ts).
function answerLine(id: string, response: object) {
  return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response } })}\n`;
}

test('given turns, it answers each message with the next, and every message after the last with the last', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, [], [saying('One', 2000), saying('Two', 2000)]);
  cli.write(messageLine(FIRST, 'First'));
  cli.write(messageLine(SECOND, 'Second'));
  cli.write(messageLine('5d2a8c4e-3f1b-4a6d-8e9c-7b0d2f4a6c44', 'Third'));
  for (let turn = 0; turn < 3; turn += 1) tick(2000);
  assert.deepEqual(replies(printed), ['One', 'Two', 'Two']);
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

test("a request of claude's holds the rest of its turn until the app answers it, which the rest then comes after", (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, [], [ASKING]);
  cli.write(messageLine(FIRST, 'Edit notes.txt'));
  tick(1800);
  assert.equal(printed.at(-1)?.type, 'control_request');
  tick(60_000);
  assert.deepEqual(replies(printed), [], 'the turn went on without an answer');

  // An answer to another request changes nothing.
  cli.write(answerLine('other', { behavior: 'allow', updatedInput: {} }));
  tick(60_000);
  assert.deepEqual(replies(printed), []);

  cli.write(answerLine('ask-1', { behavior: 'allow', updatedInput: {} }));
  tick(699);
  assert.deepEqual(replies(printed), [], 'the rest came sooner after the answer than after the request');
  tick(1);
  assert.deepEqual(replies(printed), ['Edited.']);

  // It goes on to the next message as after any turn.
  cli.write(messageLine(SECOND, 'Again'));
  tick(1800);
  assert.equal(printed.at(-1)?.type, 'control_request');
});

test('an answer the app gives as it reads the request, as for a call allowed already, lets the turn go on', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, [], [ASKING]);
  cli.on('stdout', (text) => {
    if (text.includes('"control_request"')) cli.write(answerLine('ask-1', { behavior: 'allow', updatedInput: {} }));
  });
  cli.write(messageLine(FIRST, 'Edit notes.txt'));

  // When
  // Node's mock clock sets a timer started during a tick from the tick's end, so this
  // ticks to the request first.
  tick(1800);
  tick(700);

  // Then
  assert.deepEqual(replies(printed), ['Edited.']);
});

test('a denial that stops Claude there ends the turn as a stop does', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { cli, printed, tick } = start(t, [], [ASKING]);
  cli.write(messageLine(FIRST, 'Edit notes.txt'));
  tick(1800);
  cli.write(answerLine('ask-1', { behavior: 'deny', message: 'The user said no.', interrupt: true }));
  await settle();
  assert.deepEqual(
    printed.slice(-2).map((line) => [line.type, line.subtype]),
    [
      ['user', undefined],
      ['result', 'error_during_execution'],
    ],
  );
  tick(60_000);
  assert.deepEqual(replies(printed), [], 'the rest of the turn came after the stop');
});

test("what a command in the background printed is given as claude gives it, when it's given", async (t) => {
  const { cli, printed } = start(t, [], [saying('Started.', 2000)], { b1: 'Listening on port 3000\n' });
  cli.write(controlLine('output-1', { subtype: 'get_task_output', task_id: 'b1' }));
  cli.write(controlLine('output-2', { subtype: 'get_task_output', task_id: 'b2' }));
  await settle();
  assert.deepEqual(
    printed.map((line) => (line.response as Record<string, unknown>).response),
    [{ output: 'Listening on port 3000\n', total_bytes: 23, truncated: false }, {}],
  );
});

test('scriptFrom reads turns, each line an object, and outputs from a file, and throws at a file that holds no turns', (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'mock-claude-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'turns.json');
  const reply = { type: 'result', subtype: 'success', is_error: false, result: 'Hi.' };
  fs.writeFileSync(file, JSON.stringify({ turns: [[{ at: 2000, line: reply }]] }));
  assert.deepEqual(MockClaudeCli.scriptFrom(file), { turns: [[{ at: 2000, line: JSON.stringify(reply) }]], outputs: {} });
  fs.writeFileSync(file, JSON.stringify({ turns: [[{ at: 2000, line: reply }]], outputs: { b1: 'ok\n' } }));
  assert.deepEqual(MockClaudeCli.scriptFrom(file).outputs, { b1: 'ok\n' });

  for (const wrong of [{}, { turns: [] }, { turns: [[{ at: 'soon', line: reply }]] }, { turns: [[{ at: 2000, line: 'text' }]] }]) {
    fs.writeFileSync(file, JSON.stringify(wrong));
    assert.throws(() => MockClaudeCli.scriptFrom(file), /doesn't hold \{ turns \}/);
  }
  fs.writeFileSync(file, JSON.stringify({ turns: [[{ at: 2000, line: reply }]], outputs: { b1: 3 } }));
  assert.throws(() => MockClaudeCli.scriptFrom(file), /outputs/);
  assert.throws(() => MockClaudeCli.scriptFrom(path.join(folder, 'missing.json')));
});
