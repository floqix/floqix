// Tests for a turn that the mock claude prints (printingTurn.main.ts), on a clock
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

// A turn that ends in two requests at the same time, as when two subagents ask at once, with
// the result after them.
const TWO_AT_ONCE = [
  { at: 200, line: '{"type":"control_request","request_id":"ask-1"}' },
  { at: 200, line: '{"type":"control_request","request_id":"ask-2"}' },
  { at: 500, line: '{"type":"result","result":"Done"}' },
];

// LINES, started on the test's clock, with what it has printed, each line's type in the
// order it came, and whether it has said it has printed its last line.
function started(t: TestContext, lines = LINES) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const printed: unknown[] = [];
  const done: boolean[] = [];
  const turn = new PrintingTurn(
    lines,
    (message) => printed.push('type' in message ? message.type : undefined),
    () => done.push(true),
  );
  return { turn, printed, done };
}

// Stops the test's clock for ms from now, while its timers go on, as the e2e tests' clock
// stops while the app's main process is held up.
function stopClock(t: TestContext, ms: number) {
  const { now } = Date;
  const stoppedAt = now();
  t.mock.method(Date, 'now', () => Math.max(stoppedAt, now() - ms));
}

test('each line is printed at its time from the start', (t) => {
  // Given
  const { printed } = started(t);

  // When
  t.mock.timers.tick(199);

  // Then
  assert.deepEqual(printed, ['assistant']);
});

test('a line waits for its time by the clock, when the clock has stopped for a while and its timer comes sooner', (t) => {
  // Given
  const { printed } = started(t);
  stopClock(t, 60);

  // When
  t.mock.timers.tick(159);
  const early = [...printed];
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual([early, printed], [[], ['assistant']]);
});

test('lines at the same time come in the order of the turn', (t) => {
  // Given
  const { printed } = started(t, [LINES[0], { at: 100, line: '{"type":"user"}' }, { ...LINES[2], at: 100 }]);

  // When
  t.mock.timers.tick(100);

  // Then
  assert.deepEqual(printed, ['assistant', 'user', 'result']);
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
  turn.answered('ask-1');
  t.mock.timers.tick(299);
  const early = [...printed];
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual([early, printed], [['assistant', 'control_request'], ['assistant', 'control_request', 'result']]);
});

test('a request at the same time as the one the turn holds for still comes', (t) => {
  // Given
  const { turn } = started(t, TWO_AT_ONCE);

  // When
  t.mock.timers.tick(10_000);

  // Then
  assert.deepEqual([turn.waitsOn('ask-1'), turn.waitsOn('ask-2')], [true, true]);
});

test('several requests hold the rest of the turn until the app has answered them all', (t) => {
  // Given
  const { turn, printed } = started(t, TWO_AT_ONCE);
  t.mock.timers.tick(200);
  turn.answered('ask-2');
  t.mock.timers.tick(10_000);
  const early = [...printed];

  // When
  turn.answered('ask-1');
  t.mock.timers.tick(300);

  // Then
  const requests = ['control_request', 'control_request'];
  assert.deepEqual([early, printed], [requests, [...requests, 'result']]);
});

test("what one of several requests' subagents goes on to do comes once the app has answered that one, while the others wait", (t) => {
  // Given
  const goesOn = { at: 300, line: '{"type":"control_request","request_id":"mcp-1"}', after: 'ask-1' };
  const { turn, printed } = started(t, [...TWO_AT_ONCE, goesOn]);
  t.mock.timers.tick(10_000);
  const whileBothWait = [...printed];

  // When
  turn.answered('ask-1');
  t.mock.timers.tick(100);

  // Then
  assert.deepEqual([whileBothWait, printed.slice(whileBothWait.length)], [['control_request', 'control_request'], ['control_request']]);
});

test('it holds nothing of the turn, which goes on once the app has answered the others', (t) => {
  // Given
  const goesOn = { at: 300, line: '{"type":"control_request","request_id":"mcp-1"}', after: 'ask-1' };
  const { turn, printed, done } = started(t, [...TWO_AT_ONCE, goesOn]);
  t.mock.timers.tick(200);
  turn.answered('ask-1');
  t.mock.timers.tick(100);

  // When
  turn.answered('ask-2');
  t.mock.timers.tick(300);

  // Then
  assert.deepEqual([printed.at(-1), done], ['result', [true]]);
});

test('a request the app answers before the next one at the same time has come leaves the turn waiting on that one', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const printed: unknown[] = [];
  const turn: PrintingTurn = new PrintingTurn(
    TWO_AT_ONCE,
    (message) => {
      printed.push('request_id' in message ? message.request_id : undefined);
      turn.answered('ask-1');
    },
    () => {},
  );

  // When
  // Node's mock clock sets a timer started during a tick from the tick's end, so this ticks
  // to the requests first.
  t.mock.timers.tick(200);
  t.mock.timers.tick(10_000);

  // Then
  assert.deepEqual([printed, turn.waitsOn('ask-2')], [['ask-1', 'ask-2'], true]);
});

test('a turn whose last lines are requests is over once the app has answered them all', (t) => {
  // Given
  const { turn } = started(t, TWO_AT_ONCE.slice(0, 2));
  t.mock.timers.tick(200);

  // When
  turn.answered('ask-1');
  const sooner = turn.isOver();
  turn.answered('ask-2');

  // Then
  assert.deepEqual([sooner, turn.isOver()], [false, true]);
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
