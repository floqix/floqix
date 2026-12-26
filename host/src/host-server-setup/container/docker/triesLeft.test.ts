// Tests for TriesLeft (triesLeft.ts), which setup's tests don't reach, as Docker.exec asks
// Docker how a command went with it, which only scripts/container/check.ts runs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TriesLeft } from './triesLeft.ts';

test('gives as many tries as it starts with, and no more', () => {
  // Given
  const tries = new TriesLeft(2);

  // When
  const taken = [tries.takeOne(), tries.takeOne(), tries.takeOne()];

  // Then
  assert.deepEqual(taken, [true, true, false]);
});

test('gives no try when it starts with none', () => {
  // Given
  const tries = new TriesLeft(0);

  // When
  const taken = tries.takeOne();

  // Then
  assert.equal(taken, false);
});
