// Tests for the spaces around words as they go in a text (wordSpacing.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WordSpacing } from './wordSpacing.ts';

test('puts a space between the words and a word before them', () => {
  // Given
  const befores = ['', 'Please', 'It broke.', 'Please ', 'First line\n', 'the login page ('];

  // When
  const texts = befores.map((before) => WordSpacing.fit(before, 'fix it', ''));

  // Then
  assert.deepEqual(texts, ['fix it', ' fix it', ' fix it', 'fix it', 'fix it', 'fix it']);
});

test('puts a space between the words and a word after them', () => {
  // Given
  const afters = ['', 'today', 'été', '2 times', ' today', ', then stop', ')', '\nNext line'];

  // When
  const texts = afters.map((after) => WordSpacing.fit('', 'fix it', after));

  // Then
  assert.deepEqual(texts, ['fix it', 'fix it ', 'fix it ', 'fix it ', 'fix it', 'fix it', 'fix it', 'fix it']);
});
