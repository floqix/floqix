// Tests for handing out new IDs (idSource.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IdSource } from './idSource.ts';

test('hands out ids one after another, from the first', () => {
  // Given
  const ids = new IdSource(5);

  // When
  const handedOut = Array.from({ length: 3 }, () => ids.newId());

  // Then
  assert.deepEqual(handedOut, [5, 6, 7]);
});

test('hands out ids from 1 when given no first', () => {
  // Given
  const ids = new IdSource();

  // When
  const id = ids.newId();

  // Then
  assert.equal(id, 1);
});

test('says the id the next new one gets', () => {
  // Given
  const ids = new IdSource(5);
  ids.newId();

  // When
  const upcoming = ids.upcoming();

  // Then
  assert.equal(upcoming, 6);
});

test('hands out the upcoming id only when asked for a new one', () => {
  // Given
  const ids = new IdSource(5);
  ids.upcoming();

  // When
  const id = ids.newId();

  // Then
  assert.equal(id, 5);
});
