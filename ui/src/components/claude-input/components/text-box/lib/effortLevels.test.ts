// Tests for the effort levels the effort picker offers, and the one a model works at
// when the one picked isn't one it has (effortLevels.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EffortLevels } from './effortLevels.ts';

// The levels of Opus 4.6, which has no Extra high.
const OPUS_4_6 = ['low', 'medium', 'high', 'max'];

test('a level the model has is the one it works at', () => {
  // Given
  const wanted = 'high';

  // When
  const level = EffortLevels.fallback(OPUS_4_6, wanted);

  // Then
  assert.equal(level?.value, 'high');
});

test('a level the model hasn\'t falls back to the highest it has below it', () => {
  // Given
  const wanted = 'xhigh';

  // When
  const level = EffortLevels.fallback(OPUS_4_6, wanted);

  // Then
  assert.equal(level?.value, 'high');
});

test('a model with no levels works at none', () => {
  // Given
  const levels: string[] = [];

  // When
  const level = EffortLevels.fallback(levels, 'max');

  // Then
  assert.equal(level, undefined);
});

test('a model\'s levels come low to high, by the names Claude Code gives them', () => {
  // Given
  const levels = ['max', 'low', 'xhigh'];

  // When
  const names = EffortLevels.of(levels).map((level) => level.name);

  // Then
  assert.deepEqual(names, ['Low', 'Extra high', 'Max']);
});
