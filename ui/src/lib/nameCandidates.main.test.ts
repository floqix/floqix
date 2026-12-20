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

test('without a first name, the first tried is the one numbered 1', () => {
  // Given
  const candidates = new NameCandidates((n) => `fork-${n}`);

  // When
  const tried = [candidates.next(), candidates.next(), candidates.next()];

  // Then
  assert.deepEqual(tried, ['fork-1', 'fork-2', 'fork-3']);
});
