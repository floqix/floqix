// Tests for when the system slept (systemSleep.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test, type TestContext } from 'node:test';
import { SystemSleep } from './systemSleep.main.ts';

// The system's sleep, as power tells of it at each time the test says.
function systemSleep(t: TestContext) {
  const power = new EventEmitter();
  const sleep = new SystemSleep();
  sleep.follow(power);
  const now = t.mock.method(performance, 'now');
  const tell = (event: string, at: number) => {
    now.mock.mockImplementation(() => at);
    power.emit(event);
  };
  return { sleep, tell };
}

test('a time overlaps the sleep when the system slept for some of it', (t) => {
  // Given
  const { sleep, tell } = systemSleep(t);
  tell('suspend', 1_000);
  tell('resume', 5_000);

  // When
  const overlaps = [sleep.overlaps(500, 900), sleep.overlaps(900, 1_100), sleep.overlaps(2_000, 3_000), sleep.overlaps(4_900, 5_100), sleep.overlaps(5_100, 5_300)];

  // Then
  assert.deepEqual(overlaps, [false, true, true, true, false]);
});

test('the system still sleeps until the app has heard that it resumed', (t) => {
  // Given
  const { sleep, tell } = systemSleep(t);

  // When
  tell('suspend', 1_000);

  // Then
  assert.equal(sleep.overlaps(1_050, 9_000_000), true);
});

test('no time overlaps the sleep of a system that has not slept', () => {
  // Given
  const sleep = new SystemSleep();

  // When
  const overlaps = sleep.overlaps(0, 1_000);

  // Then
  assert.equal(overlaps, false);
});
