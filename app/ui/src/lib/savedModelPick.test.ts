import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SavedModelPick } from './savedModelPick.ts';

test('a pick saved with null for what it left to Claude Code\'s settings reads back without it', () => {
  // Given
  const saved = JSON.parse('{ "model": "opus", "effort": null }');

  // When
  const pick = SavedModelPick.of(saved);

  // Then
  assert.deepEqual(pick, { model: 'opus' });
});

test('what isn\'t a pick reads back as neither picked', () => {
  // Given
  const saved = [7, undefined, null, ''].map((value) => ({ model: value, effort: value }));

  // When
  const picks = [...saved, 'opus', null, undefined].map(SavedModelPick.of);

  // Then
  assert.deepEqual(picks, [{}, {}, {}, {}, {}, {}, {}]);
});
