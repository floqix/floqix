// Tests for RequestIds (requestIds.ts), with what server.test.ts doesn't check through the
// connections it makes, which tell their answers apart by them: which ids they are.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RequestIds } from './requestIds.ts';

test('gives each request an id of its own, from 1', () => {
  // Given
  const ids = new RequestIds();

  // When
  const given = [ids.newId(), ids.newId(), ids.newId()];

  // Then
  assert.deepEqual(given, [1, 2, 3]);
});
