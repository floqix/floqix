// Tests for the clock that leaves out the time that the app's main process is held up (steadyClock.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { SteadyClock } from './steadyClock.ts';

// When the system's clock says it is as each test starts, a Date.now() time.
const START = 1_000_000;

// How long the system's clock goes on before the clock's timer comes again, in ms.
const TICK = 20;

// The clock in a test, which moves the system's on with run and holdUp.
function clockOf(t: TestContext) {
  t.mock.timers.enable({ apis: ['setInterval', 'Date'], now: START });
  return new SteadyClock(Date.now);
}

// Goes on for ms, in which the clock's timer comes each time it should.
function run(t: TestContext, ms: number) {
  for (const _tick of Array.from({ length: ms / TICK })) t.mock.timers.tick(TICK);
}

// Holds the JavaScript up for ms, in which no timer comes.
function holdUp(t: TestContext, ms: number) {
  t.mock.timers.setTime(Date.now() + ms);
}

test("says what the system's clock does while the JavaScript runs", (t) => {
  // Given
  const clock = clockOf(t);

  // When
  run(t, 1000);

  // Then
  assert.equal(clock.now() - START, 1000);
});

test('goes on while its timer is no later than it can be with nothing held up', (t) => {
  // Given
  const clock = clockOf(t);

  // When
  holdUp(t, 70);

  // Then
  assert.equal(clock.now() - START, 70);
});

test('waits for its timer while the JavaScript is held up', (t) => {
  // Given
  const clock = clockOf(t);

  // When
  holdUp(t, 3000);

  // Then
  assert.equal(clock.now() - START, 70);
});

test('goes on from where it waited once the JavaScript runs again', (t) => {
  // Given
  const clock = clockOf(t);
  holdUp(t, 3000);

  // When
  run(t, 1000);

  // Then
  // Its timer comes again in the first 20 ms, which it has waited through too.
  assert.equal(clock.now() - START, 70 + 980);
});

test('leaves out each time that the JavaScript is held up', (t) => {
  // Given
  const clock = clockOf(t);
  holdUp(t, 3000);
  run(t, 1000);
  holdUp(t, 5000);

  // When
  run(t, 1000);

  // Then
  assert.equal(clock.now() - START, 2 * (70 + 980));
});
