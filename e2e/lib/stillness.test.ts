// Tests for Stillness (stillness.ts), with what the app's tests don't check, as the app's
// page has usually stopped changing by its first screenshot: that a look that differs
// starts the count again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Stillness } from './stillness.ts';

// Two looks at a page that differ, as when something on it moves.
const BEFORE = 'before';
const AFTER = 'after';

// Whether stillness says the page has stopped changing after each of looks is taken in,
// in turn.
function stillAfterEach(stillness: Stillness<string>, looks: string[]) {
  return looks.map((look) => {
    stillness.see(look);
    return stillness.isStill();
  });
}

test('says something has stopped changing once three looks in a row are alike, and not before', () => {
  // Given
  const stillness = new Stillness(3, (one: string, other: string) => one === other);

  // When
  const still = stillAfterEach(stillness, [BEFORE, BEFORE, BEFORE]);

  // Then
  assert.deepEqual(still, [false, false, true]);
});

test('waits for three more alike once a look differs from the one before', () => {
  // Given
  const stillness = new Stillness(3, (one: string, other: string) => one === other);

  // When
  const still = stillAfterEach(stillness, [BEFORE, BEFORE, AFTER, AFTER, AFTER]);

  // Then
  assert.deepEqual(still, [false, false, false, false, true]);
});

test('takes two looks as alike as the comparison it was given says', () => {
  // Given
  const stillness = new Stillness(2, (one: string, other: string) => one.length === other.length);

  // When
  const still = stillAfterEach(stillness, ['before', 'beside']);

  // Then
  assert.deepEqual(still, [false, true]);
});
