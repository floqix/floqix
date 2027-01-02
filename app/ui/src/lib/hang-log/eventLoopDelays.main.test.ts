// Tests for how late the main process's event loop ran (eventLoopDelays.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { EventLoopDelays } from './eventLoopDelays.main.ts';

// The delays, from 1,000 ms on a clock of the test's own, and the hangs they've told of.
function delays(t: TestContext) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const clock = { now: 1_000 };
  const hangs: { from: number; to: number }[] = [];
  const measured = new EventLoopDelays((from, to) => hangs.push({ from, to }), () => clock.now);
  measured.start();
  return { clock, hangs, measured };
}

// Has the delays' timer run at each of times, by clock.
function runAt(t: TestContext, clock: { now: number }, ...times: number[]) {
  for (const time of times) {
    clock.now = time;
    t.mock.timers.tick(100);
  }
}

test('tells of a hang once the timer runs 200 ms late or more', (t) => {
  // Given
  const { clock, hangs } = delays(t);

  // When
  runAt(t, clock, 1_100, 1_399, 1_700, 1_800);

  // Then
  assert.deepEqual(hangs, [{ from: 1_499, to: 1_700 }]);
});

test('the longest delay between two times is that of a run that was waited for then', (t) => {
  // Given
  const { clock, measured } = delays(t);
  runAt(t, clock, 1_100, 1_250, 1_900, 2_000, 2_130);

  // When
  const longest = [measured.longestBetween(1_300, 1_400), measured.longestBetween(1_800, 1_850), measured.longestBetween(1_950, 2_120)];

  // Then
  assert.deepEqual(longest, [550, 550, 30]);
});

test('a run that is still waited for counts as late as it is by now', (t) => {
  // Given
  const { clock, measured } = delays(t);
  clock.now = 1_700;

  // When
  const longest = measured.longestBetween(1_000, 1_700);

  // Then
  assert.equal(longest, 600);
});
