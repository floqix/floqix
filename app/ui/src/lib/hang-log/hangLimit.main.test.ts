// Tests for how many hangs the log takes (hangLimit.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { HangLimit } from './hangLimit.main.ts';

const MINUTE_MS = 60_000;

// A limit that has allowed ten clicks of 300 ms, one each second, with its clock in the test's hands.
function afterTenClicks(t: TestContext) {
  t.mock.timers.enable({ apis: ['Date'] });
  const limit = new HangLimit();
  for (let click = 0; click < 10; click += 1) {
    limit.allows('click', 300);
    t.mock.timers.tick(1_000);
  }
  return limit;
}

test('after ten of a kind within ten minutes, only one twice as long is allowed', (t) => {
  // Given
  const limit = afterTenClicks(t);

  // When
  const allowed = [limit.allows('click', 300), limit.allows('click', 590), limit.allows('click', 600), limit.allows('click', 1_100), limit.allows('click', 1_200)];

  // Then
  assert.deepEqual(allowed, [false, false, true, false, true]);
});

test('another kind has a limit of its own', (t) => {
  // Given
  const limit = afterTenClicks(t);

  // When
  const allowed = limit.allows('frame', 200);

  // Then
  assert.equal(allowed, true);
});

test('ten minutes later, as many are allowed again', (t) => {
  // Given
  const limit = afterTenClicks(t);

  // When
  t.mock.timers.tick(10 * MINUTE_MS);

  // Then
  assert.equal(limit.allows('click', 300), true);
});

test('says how many it left out, once', (t) => {
  // Given
  const limit = afterTenClicks(t);
  limit.allows('click', 300);
  limit.allows('click', 400);

  // When
  const leftOut = [limit.takeLeftOut(), limit.takeLeftOut()];

  // Then
  assert.deepEqual(leftOut, [2, 0]);
});
