// Tests for the text that the speech model's tokens spell (vocabulary.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vocabulary } from './vocabulary.main.ts';

test('spells the space before a word', () => {
  // Given
  const vocabulary = new Vocabulary({ Run: 0, Ġthe: 1, Ġtests: 2, '.': 3 });

  // When
  const text = vocabulary.text([0, 1, 2, 3]);

  // Then
  assert.equal(text, 'Run the tests.');
});

test('spells a letter whose bytes are in two tokens', () => {
  // Given
  const vocabulary = new Vocabulary({ caf: 0, Ã: 1, '©': 2 });

  // When
  const text = vocabulary.text([0, 1, 2]);

  // Then
  assert.equal(text, 'café');
});

test('spells nothing for a token without a piece', () => {
  // Given
  const vocabulary = new Vocabulary({ Run: 0 });

  // When
  const text = vocabulary.text([0, 50362]);

  // Then
  assert.equal(text, 'Run');
});
