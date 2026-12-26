// Tests for how the app says what a project's limit on its concurrent sessions does
// (concurrencyLimitWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConcurrencyLimitWords } from './concurrencyLimitWords.ts';

test('a position in line reads as an ordinal, and the first as the next', () => {
  // Given
  const positions = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23];

  // When
  const words = positions.map(ConcurrencyLimitWords.position);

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

test('where a session is in line comes with the limit it waits for, while there is one', () => {
  // Given
  const waiting = [{ position: 1, limit: 1 }, { position: 2, limit: 3 }, { position: 2 }];

  // When
  const words = waiting.map(ConcurrencyLimitWords.inLine);

  // Then
  assert.deepEqual(words, ['Next in line · max 1 concurrent session', '2nd in line · max 3 concurrent sessions', '2nd in line']);
});

test('a limit reads as how many sessions it lets run', () => {
  // Given
  const limits = [1, 2];

  // When
  const words = limits.map(ConcurrencyLimitWords.sessions);

  // Then
  assert.deepEqual(words, ['1 concurrent session', '2 concurrent sessions']);
});
