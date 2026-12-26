// Tests for adding up a part of the app's renders (renderTotal.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RenderTotal } from './renderTotal.ts';

test("adds up a part's renders: how many, their time in all and the slowest", () => {
  // Given
  const total = new RenderTotal();

  // When
  for (const ms of [3, 12, 5]) total.record(ms);

  // Then
  assert.deepEqual(total.summary(), { count: 3, ms: 20, slowest: 12 });
});

test('gives a copy, which later renders leave as it was', () => {
  // Given
  const total = new RenderTotal();
  total.record(3);
  const summary = total.summary();

  // When
  total.record(5);

  // Then
  assert.deepEqual(summary, { count: 1, ms: 3, slowest: 3 });
});
