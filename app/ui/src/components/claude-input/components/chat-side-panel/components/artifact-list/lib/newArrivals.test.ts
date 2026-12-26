// Tests for telling which items of a list arrived after it was first drawn
// (newArrivals.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NewArrivals } from './newArrivals.ts';

test('only an item the list opened without has arrived', () => {
  // Given
  const arrivals = new NewArrivals(['commit 3f2a9c1', 'commit b71e04d']);

  // When
  const arrived = ['commit 3f2a9c1', 'commit e09c5a8'].map((key) => arrivals.arrived(key));

  // Then
  assert.deepEqual(arrived, [false, true]);
});
