// Tests for when the system slept (systemSleep.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test, type TestContext } from 'node:test';
import { SystemSleep } from './systemSleep.main.ts';

// The sleep of a system that was suspended at suspendedAt and resumed at resumedAt, if it has yet.
function systemSleep(t: TestContext, suspendedAt: number, resumedAt?: number) {
  const power = new EventEmitter();
  const sleep = new SystemSleep();
  sleep.follow(power);
  const now = t.mock.method(performance, 'now', () => suspendedAt);
  power.emit('suspend');
  if (resumedAt === undefined) return sleep;
  now.mock.mockImplementation(() => resumedAt);
  power.emit('resume');
  return sleep;
}

test('a time overlaps the sleep when the system slept for some of it', (t) => {
  // Given
  const sleep = systemSleep(t, 1_000, 5_000);

  // When
  const overlaps = [sleep.overlaps(500, 900), sleep.overlaps(900, 1_100), sleep.overlaps(2_000, 3_000), sleep.overlaps(4_900, 5_100), sleep.overlaps(5_100, 5_300)];

  // Then
  assert.deepEqual(overlaps, [false, true, true, true, false]);
});

test('the system still sleeps until the app has heard that it resumed', (t) => {
  // Given
  const sleep = systemSleep(t, 1_000);

  // When
  const overlaps = sleep.overlaps(1_050, 9_000_000);

  // Then
  assert.equal(overlaps, true);
});

test('no time overlaps the sleep of a system that has not slept', () => {
  // Given
  const sleep = new SystemSleep();

  // When
  const overlaps = sleep.overlaps(0, 1_000);

  // Then
  assert.equal(overlaps, false);
});
