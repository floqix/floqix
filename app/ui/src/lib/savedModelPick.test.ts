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

// 1.8.0 refuses to send a queued message whose pick leaves out the model or the effort level.
test('a pick has null in a file for what it leaves to Claude Code\'s settings', () => {
  // Given
  const picks = [{}, { model: 'opus' }, { effort: 'high' }, { model: 'opus', effort: 'high' }];

  // When
  const inFile = picks.map(SavedModelPick.withNulls);

  // Then
  assert.deepEqual(inFile, [
    { model: null, effort: null },
    { model: 'opus', effort: null },
    { model: null, effort: 'high' },
    { model: 'opus', effort: 'high' },
  ]);
});
