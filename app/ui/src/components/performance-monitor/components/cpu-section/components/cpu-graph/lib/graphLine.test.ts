// Tests for the line a CPU graph draws (graphLine.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GraphLine } from './graphLine.ts';

test('the top of a graph is the first of 10, 25, 50 and 100 that clears every value', () => {
  // Given
  const peaks = [3, 20, 40, 80];

  // When
  const ceilings = peaks.map((peak) => new GraphLine([peak], 0, 60).ceiling);

  // Then
  assert.deepEqual(ceilings, [10, 25, 50, 100]);
});

test('the newest reading is at the right edge, and the one before it a slot to its left', () => {
  // Given
  const graph = new GraphLine([5, 10], 10, 3);

  // When
  const path = graph.path();

  // Then
  assert.equal(path, 'M300.0,28.0 L600.0,0.0');
});

test('the area under the line runs down from its ends to the bottom', () => {
  // Given
  const graph = new GraphLine([5, 10], 10, 3);

  // When
  const area = graph.area();

  // Then
  assert.equal(area, '300.0,28.0 600.0,0.0 600,56 300.0,56');
});

test('one reading draws no line and no area', () => {
  // Given
  const graph = new GraphLine([5], 5, 60);

  // When
  const drawn = [graph.path(), graph.area()];

  // Then
  assert.deepEqual(drawn, ['', '']);
});
