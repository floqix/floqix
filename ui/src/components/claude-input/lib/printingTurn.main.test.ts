// Tests for a turn that the stand-in for claude prints (printingTurn.main.ts), on a clock
// the test moves by hand (t.mock.timers). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { PrintingTurn } from './printingTurn.main.ts';

// A turn of three lines: Claude's text at 100 ms, a request to use a tool at 200 ms, and
// the result at 500 ms.
const LINES = [
  { at: 100, line: '{"type":"assistant","text":"Reading"}' },
  { at: 200, line: '{"type":"control_request","request_id":"ask-1"}' },
  { at: 500, line: '{"type":"result","result":"Done"}' },
];

// LINES, started on the test's clock, with what it has printed, each line's type in the
// order it came, and whether it has said it has printed its last line.
function started(t: TestContext, lines = LINES) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const printed: unknown[] = [];
  const done: boolean[] = [];
  const turn = new PrintingTurn(
    lines,
    (message) => printed.push('type' in message ? message.type : undefined),
    () => done.push(true),
  );
  return { turn, printed, done };
}

test('each line is printed at its time from the start', (t) => {
  // Given
  const { printed } = started(t);

  // When
  t.mock.timers.tick(199);

  // Then
  assert.deepEqual(printed, ['assistant']);
});

test("a request holds the rest of the turn while the app doesn't answer it", (t) => {
  // Given
  const { printed } = started(t);

  // When
  t.mock.timers.tick(10_000);

  // Then
  assert.deepEqual(printed, ['assistant', 'control_request']);
});

test('the turn waits on the request it holds for', (t) => {
  // Given
  const { turn } = started(t);

  // When
  t.mock.timers.tick(200);

  // Then
  assert.deepEqual([turn.waitsOn('ask-1'), turn.waitsOn('ask-2')], [true, false]);
});

test('once the app answers, the rest comes as long after the answer as it came after the request', (t) => {
  // Given
  const { turn, printed } = started(t);
  t.mock.timers.tick(1000);

  // When
  turn.goOn();
  t.mock.timers.tick(299);
  const early = [...printed];
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual([early, printed], [['assistant', 'control_request'], ['assistant', 'control_request', 'result']]);
});

test('the turn says so once it has printed its last line', (t) => {
  // Given
  const { done } = started(t, [LINES[0], LINES[2]]);

  // When
  t.mock.timers.tick(500);

  // Then
  assert.deepEqual(done, [true]);
});

test('nothing more of a stopped turn comes, and it never says it has printed its last line', (t) => {
  // Given
  const { turn, printed, done } = started(t, [LINES[0], LINES[2]]);
  t.mock.timers.tick(100);

  // When
  turn.stop();
  t.mock.timers.tick(10_000);

  // Then
  assert.deepEqual({ printed, done }, { printed: ['assistant'], done: [] });
});

test("the lines among the first that haven't been printed are given as claude's messages", (t) => {
  // Given
  const { turn } = started(t);
  t.mock.timers.tick(100);

  // When
  const unprinted = turn.unprintedOf(2);

  // Then
  assert.deepEqual(unprinted, [{ type: 'control_request', request_id: 'ask-1' }]);
});
