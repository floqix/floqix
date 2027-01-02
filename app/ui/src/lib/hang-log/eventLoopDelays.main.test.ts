// Tests for how late the main process's event loop ran (eventLoopDelays.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { EventLoopDelays } from './eventLoopDelays.main.ts';

// The delays, from 1,000 ms on a clock of the test's own, which its timer is run by: runAt has it run
// at each of times. And the hangs it has told of.
function delays(t: TestContext) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const clock = { now: 1_000 };
  const hangs: { from: number; to: number }[] = [];
  const measured = new EventLoopDelays((from, to) => hangs.push({ from, to }), () => clock.now);
  measured.start();
  const runAt = (...times: number[]) => {
    for (const time of times) {
      clock.now = time;
      t.mock.timers.tick(100);
    }
  };
  return { hangs, measured, runAt };
}

test('tells of a hang once the timer runs 200 ms late or more', (t) => {
  // Given
  const { hangs, runAt } = delays(t);

  // When
  runAt(1_100, 1_399, 1_700, 1_800);

  // Then
  assert.deepEqual(hangs, [{ from: 1_499, to: 1_700 }]);
});

test('the longest delay between two times is that of a run that was waited for then', (t) => {
  // Given
  const { measured, runAt } = delays(t);
  runAt(1_100, 1_250, 1_900, 2_000, 2_130);

  // When
  const longest = [measured.longestBetween(1_300, 1_400), measured.longestBetween(1_800, 1_850), measured.longestBetween(1_950, 2_120)];

  // Then
  assert.deepEqual(longest, [550, 550, 30]);
});

test('a run that is still waited for counts as late as it is by now', (t) => {
  // Given
  const clock = { now: 1_000 };
  t.mock.timers.enable({ apis: ['setInterval'] });
  const measured = new EventLoopDelays(() => {}, () => clock.now);
  measured.start();

  // When
  clock.now = 1_700;

  // Then
  assert.equal(measured.longestBetween(1_000, 1_700), 600);
});
