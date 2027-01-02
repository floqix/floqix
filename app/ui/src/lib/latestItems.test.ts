// Tests for the latest items of a growing list (latestItems.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LatestItems } from './latestItems.ts';

test('keeps the latest items, and lets the oldest go', () => {
  // Given
  const items = new LatestItems<number>(3);

  // When
  const kept = [1, 2, 3, 4, 5, 6, 7].map((item) => {
    items.add(item);
    return items.all();
  });

  // Then
  assert.deepEqual(kept, [[1], [1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5, 6], [5, 6, 7]]);
});

test('has none once cleared', () => {
  // Given
  const items = new LatestItems<number>(3);
  items.add(1);

  // When
  items.clear();

  // Then
  assert.deepEqual(items.all(), []);
});
