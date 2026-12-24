// Tests for how the app says that a session waits its turn (sessionLineWords.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SessionLineWords } from './sessionLineWords.ts';

test('a place in line reads as an ordinal, and the first as the next', () => {
  // Given
  const places = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23];

  // When
  const words = places.map(SessionLineWords.place);

  // Then
  const expected = [
    'Next in line',
    '2nd in line',
    '3rd in line',
    '4th in line',
    '11th in line',
    '12th in line',
    '13th in line',
    '21st in line',
    '22nd in line',
    '23rd in line',
  ];
  assert.deepEqual(words, expected);
});

test('a limit reads as how many sessions it lets run', () => {
  // Given
  const limits = [1, 2];

  // When
  const words = limits.map(SessionLineWords.sessions);

  // Then
  assert.deepEqual(words, ['1 concurrent session', '2 concurrent sessions']);
});
