// Tests for which features in development are switched on, as they're kept in
// localStorage (switchedOnFeatures.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SwitchedOnFeatures } from './switchedOnFeatures.ts';

test('the features saved as switched on are on, and no others', () => {
  // Given
  const saved = '["board","files"]';

  // When
  const features = SwitchedOnFeatures.fromSaved(saved);

  // Then
  assert.deepEqual(['board', 'files', 'terminal'].map((id) => features.has(id)), [true, true, false]);
});

test('with nothing saved, no feature is on', () => {
  // Given
  const saved = null;

  // When
  const features = SwitchedOnFeatures.fromSaved(saved);

  // Then
  assert.equal(features.saved(), '[]');
});

test("what's saved that isn't JSON leaves no feature on", () => {
  // Given
  const saved = 'board';

  // When
  const features = SwitchedOnFeatures.fromSaved(saved);

  // Then
  assert.equal(features.saved(), '[]');
});

test("saved JSON that isn't a list leaves no feature on", () => {
  // Given
  const saved = '{"board":true}';

  // When
  const features = SwitchedOnFeatures.fromSaved(saved);

  // Then
  assert.equal(features.saved(), '[]');
});

test('only the strings in the saved list are taken', () => {
  // Given
  const saved = '["board",3,null,{"id":"files"}]';

  // When
  const features = SwitchedOnFeatures.fromSaved(saved);

  // Then
  assert.equal(features.saved(), '["board"]');
});

test('switching a feature on adds it to what is saved', () => {
  // Given
  const features = SwitchedOnFeatures.fromSaved('["files"]');

  // When
  const switched = features.with('board', true);

  // Then
  assert.equal(switched.saved(), '["files","board"]');
});

test('switching a feature off takes it out of what is saved', () => {
  // Given
  const features = SwitchedOnFeatures.fromSaved('["board","files"]');

  // When
  const switched = features.with('board', false);

  // Then
  assert.equal(switched.saved(), '["files"]');
});
