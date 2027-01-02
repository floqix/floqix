// Tests for how long a press of a button shows (buttonPress.ts). npm test runs them. What
// begins one on the page, and what ends it, is for the end-to-end tests
// (e2e/button-presses.test.ts, at the repository's root).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { ButtonPress } from './buttonPress.ts';

// The shortest that a press shows, in ms.
const SHORTEST_MS = 120;

// A press that has just begun, on a clock that the test t moves on, and what it has said of
// whether it shows, the latest last.
function begunPress(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const shown: boolean[] = [];
  const press = new ButtonPress((shows) => shown.push(shows));
  return { press, shown };
}

test('a press shows at once', (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const shown: boolean[] = [];

  // When
  new ButtonPress((shows) => shown.push(shows));

  // Then
  assert.deepEqual(shown, [true]);
});

test('a quick click still shows just before the shortest time is over', (t) => {
  // Given
  const { press, shown } = begunPress(t);

  // When
  press.hide();
  t.mock.timers.tick(SHORTEST_MS - 1);

  // Then
  assert.equal(shown.at(-1), true);
});

test('a quick click stops showing once the shortest time is over', (t) => {
  // Given
  const { press, shown } = begunPress(t);

  // When
  press.hide();
  t.mock.timers.tick(SHORTEST_MS);

  // Then
  assert.equal(shown.at(-1), false);
});

test('a press shows for as long as you hold the button down', (t) => {
  // Given
  const { shown } = begunPress(t);

  // When
  t.mock.timers.tick(10 * SHORTEST_MS);

  // Then
  assert.equal(shown.at(-1), true);
});

test('a press held for longer than the shortest time stops showing as you let go', (t) => {
  // Given
  const { press, shown } = begunPress(t);
  t.mock.timers.tick(SHORTEST_MS);

  // When
  press.hide();

  // Then
  assert.equal(shown.at(-1), false);
});

test('a press shows again as you slide back onto the button', (t) => {
  // Given
  const { press, shown } = begunPress(t);
  t.mock.timers.tick(SHORTEST_MS);
  press.hide();

  // When
  press.show();

  // Then
  assert.equal(shown.at(-1), true);
});

test('a press that another takes the place of stops showing at once', (t) => {
  // Given
  const { press, shown } = begunPress(t);

  // When
  press.end();

  // Then
  assert.equal(shown.at(-1), false);
});

test("a press that another took the place of doesn't cut that one short", (t) => {
  // Given
  const { press, shown } = begunPress(t);
  t.mock.timers.tick(SHORTEST_MS / 2);
  press.end();
  const next = new ButtonPress((shows) => shown.push(shows));

  // When
  next.hide();
  t.mock.timers.tick(SHORTEST_MS - 1);

  // Then
  assert.equal(shown.at(-1), true);
});
