// Tests for the words for how many events a Refresh found (newEventsWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NewEventsWords } from './newEventsWords.ts';

test('says how many events are new, with thousands marked, or that none are', () => {
  // Given
  const counts = [0, 1, 3, 1532];

  // When
  const words = counts.map((count) => NewEventsWords.of(count));

  // Then
  assert.deepEqual(words, ['No new events', '1 new event', '3 new events', '1,532 new events']);
});
