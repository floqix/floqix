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

test('a pick reads back with the switch that it takes in', () => {
  // Given
  const saved = JSON.parse('{ "effort": "max", "afterSwitch": "to-max" }');

  // When
  const pick = SavedModelPick.of(saved);

  // Then
  assert.deepEqual(pick, { effort: 'max', afterSwitch: 'to-max' });
});

// 1.8.0 refuses to send a queued message whose pick leaves out the model or the effort level.
test('a pick has null in a file for what it leaves to Claude Code\'s settings, and leaves out the switch it takes in', () => {
  // Given
  const picks = [{}, { model: 'opus' }, { effort: 'high' }, { model: 'opus', effort: 'high', afterSwitch: 'to-high' }];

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
