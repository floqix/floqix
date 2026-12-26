// Tests for how far apart two words are (editDistance.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EditDistance } from './editDistance.ts';

test('a word is no distance from itself, and one changed, added or removed letter is one', () => {
  // Given
  const pairs = [
    ['code-review', 'code-review'],
    ['code-revew', 'code-review'],
    ['code-reviews', 'code-review'],
    ['code-rewiew', 'code-review'],
  ];

  // When
  const distances = pairs.map(([first, second]) => EditDistance.between(first, second));

  // Then
  assert.deepEqual(distances, [0, 1, 1, 1]);
});

test('an empty word is as far from another as that one is long', () => {
  // Given
  const word = 'simplify';

  // When
  const distance = EditDistance.between('', word);

  // Then
  assert.equal(distance, 8);
});
