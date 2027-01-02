// Tests for how busy the system was lately (systemCpuHistory.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import { test, type TestContext } from 'node:test';
import { SystemCpuHistory } from './systemCpuHistory.main.ts';

// The history of a system with a single core, and how long that has been busy (user) and idle so far,
// which together are the time by the history's clock.
function cpuHistory(t: TestContext) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const core = { user: 0, nice: 0, sys: 0, idle: 0, irq: 0 };
  t.mock.method(os, 'cpus', () => [{ model: 'The core', speed: 3_000, times: { ...core } }]);
  t.mock.method(performance, 'now', () => core.user + core.idle);
  const history = new SystemCpuHistory();
  history.start();
  return { core, history };
}

// A second goes by, in which core was busy for busyMs, and the history reads its times.
function passSecond(t: TestContext, core: { user: number; idle: number }, busyMs: number) {
  core.user += busyMs;
  core.idle += 1_000 - busyMs;
  t.mock.timers.tick(1_000);
}

test('goes by the reading before a time and the one after it', (t) => {
  // Given
  const { core, history } = cpuHistory(t);
  passSecond(t, core, 0);
  passSecond(t, core, 750);
  passSecond(t, core, 0);

  // When
  const busy = history.between(1_100, 1_900);

  // Then
  assert.equal(busy, 75);
});

test('reads the times itself when none have been read since, as in a hang of the main process', (t) => {
  // Given
  const { core, history } = cpuHistory(t);
  passSecond(t, core, 0);
  core.user += 2_500;

  // When
  const busy = history.between(1_100, 3_500);

  // Then
  assert.equal(busy, 100);
});

test('goes by the first reading for a time that began before it', (t) => {
  // Given
  const { core, history } = cpuHistory(t);
  passSecond(t, core, 500);

  // When
  const busy = history.between(-200, 900);

  // Then
  assert.equal(busy, 50);
});
