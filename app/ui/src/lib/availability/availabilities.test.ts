// Tests for every way a host can be, in the one word the app shows of it (availabilities.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Availabilities } from './availabilities.ts';

test('each reads as its own word', () => {
  // Given
  const all = Availabilities.ALL;

  // When
  const words = all.map((each) => each.words);

  // Then
  assert.deepEqual(words, ['Healthy', 'Unhealthy', 'Connected', 'Checking', 'Connecting', 'Offline']);
});

test('what the app knows of a host as text is the one with that text', () => {
  // Given
  const text = 'offline';

  // When
  const availability = Availabilities.of(text);

  // Then
  assert.equal(availability, Availabilities.OFFLINE);
});

test("text that is none of them is checking, as the app can't tell", () => {
  // Given
  const text = 'unknown';

  // When
  const availability = Availabilities.of(text);

  // Then
  assert.equal(availability, Availabilities.CHECKING);
});
