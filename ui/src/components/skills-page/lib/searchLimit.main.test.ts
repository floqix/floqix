// Tests for the limit on how many folders a search for skills looks in
// (searchLimit.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchLimit } from './searchLimit.main.ts';

test('hands the search every folder while the limit allows', () => {
  // Given
  const limit = new SearchLimit(5);
  limit.take(['a', 'b']);

  // When
  const taken = limit.take(['c', 'd', 'e']);

  // Then
  assert.deepEqual(taken, ['c', 'd', 'e']);
});

test('hands the search as many folders as the limit has left once there are more', () => {
  // Given
  const limit = new SearchLimit(3);
  limit.take(['a', 'b']);

  // When
  const taken = limit.take(['c', 'd', 'e']);

  // Then
  assert.deepEqual(taken, ['c']);
});

test('says it left folders out once it had to', () => {
  // Given
  const limit = new SearchLimit(3);
  limit.take(['a', 'b']);
  limit.take(['c', 'd', 'e']);

  // When
  const leftOut = limit.leftFoldersOut();

  // Then
  assert.equal(leftOut, true);
});

test('leaves no folder out when the search ends at the limit exactly', () => {
  // Given
  const limit = new SearchLimit(3);
  limit.take(['a', 'b', 'c']);

  // When
  const leftOut = limit.leftFoldersOut();

  // Then
  assert.equal(leftOut, false);
});
