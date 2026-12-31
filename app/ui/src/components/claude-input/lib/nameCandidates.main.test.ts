// Tests for the names tried one after another to find a free one (NameCandidates in
// nameCandidates.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NameCandidates } from './nameCandidates.main.ts';

test('the first name tried is the one given, then the name numbered from 2 on', () => {
  // Given
  const candidates = new NameCandidates((n) => `pdf-${n}`, 'pdf');

  // When
  const tried = [candidates.next(), candidates.next(), candidates.next()];

  // Then
  assert.deepEqual(tried, ['pdf', 'pdf-2', 'pdf-3']);
});
