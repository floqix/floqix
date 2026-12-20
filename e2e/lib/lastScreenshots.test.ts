// Tests for LastScreenshots (lastScreenshots.ts), with what the app's tests don't check, as
// the app's page has usually stopped changing by its first screenshot: that a screenshot
// that differs starts the count again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LastScreenshots } from './lastScreenshots.ts';

// Two screenshots of a page that differ, as when something on it moves.
const BEFORE = Buffer.from('before');
const AFTER = Buffer.from('after');

// Whether the last screenshots are the same after each of screenshots is added, in turn.
function sameAfterEach(last: LastScreenshots, screenshots: Buffer[]) {
  return screenshots.map((screenshot) => {
    last.add(screenshot);
    return last.areSame();
  });
}

test('says the last three screenshots are the same once three in a row are, and not before', () => {
  // Given
  const lastThree = new LastScreenshots(3);

  // When
  const same = sameAfterEach(lastThree, [BEFORE, BEFORE, BEFORE]);

  // Then
  assert.deepEqual(same, [false, false, true]);
});

test('waits for three more in a row once a screenshot differs from the one before', () => {
  // Given
  const lastThree = new LastScreenshots(3);

  // When
  const same = sameAfterEach(lastThree, [BEFORE, BEFORE, AFTER, AFTER, AFTER]);

  // Then
  assert.deepEqual(same, [false, false, false, false, true]);
});
