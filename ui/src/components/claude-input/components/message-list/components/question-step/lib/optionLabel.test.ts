// Tests for how an option's label, as Claude writes it, is shown (optionLabel.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OptionLabel } from './optionLabel.ts';

test('an answer is read back without the "(Recommended)" of each option Claude recommended', () => {
  // Given
  const answer = 'Rows (Recommended), A list of my own';

  // When
  const shown = OptionLabel.answerShown(answer);

  // Then
  assert.equal(shown, 'Rows, A list of my own');
});
