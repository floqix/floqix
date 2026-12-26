// Tests for telling the latest of several asks from earlier ones (LatestAsk in
// latestAsk.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LatestAsk } from './latestAsk.ts';

test('only the ask made last is the latest', () => {
  // Given
  const asks = new LatestAsk();
  const first = asks.newAsk();
  const second = asks.newAsk();

  // When
  const latest = [asks.isLatest(first), asks.isLatest(second)];

  // Then
  assert.deepEqual(latest, [false, true]);
});
