// Tests for RetryPolicy (retryPolicy.ts), which attempts again what fails now and then. They
// change nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RetryPolicy } from './retryPolicy.ts';

// A download that fails as each of errors says, one after another, and then succeeds.
function failing(...errors: string[]) {
  return async () => {
    const error = errors.shift();
    if (error) throw new Error(error);
    return 'downloaded';
  };
}

test('what fails is attempted again until it succeeds', async () => {
  // Given
  const retries = new RetryPolicy([1, 1]);

  // When
  const outcome = await retries.run(failing('cut off', 'refused'));

  // Then
  assert.equal(outcome, 'downloaded');
});

test('what fails on every attempt fails as the last one did', async () => {
  // Given
  const retries = new RetryPolicy([1, 1]);

  // When
  const outcome = retries.run(failing('cut off', 'refused', 'timed out', 'never reached'));

  // Then
  await assert.rejects(outcome, /timed out/);
});

test('waits before each attempt after the first', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const attempts: string[] = [];
  const download = failing('cut off', 'refused');
  void new RetryPolicy([1000, 2000]).run(() => {
    attempts.push('attempt');
    return download();
  });

  // When
  const made = [];
  for (const ms of [0, 999, 1, 1999, 1]) {
    t.mock.timers.tick(ms);
    await new Promise(setImmediate);
    made.push(attempts.length);
  }

  // Then
  assert.deepEqual(made, [1, 1, 2, 2, 3]);
});
