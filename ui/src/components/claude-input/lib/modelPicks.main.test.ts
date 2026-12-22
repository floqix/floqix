// Tests for the model and effort level picked for a chat's message, as checked before
// they go to claude and as the arguments claude starts with (modelPicks.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModelPick } from '../../../lib/bridge.ts';
import { ModelPicks } from './modelPicks.main.ts';

test('aliases, model IDs and the effort levels claude takes all go to claude', () => {
  // Given
  const picks: ModelPick[] = [
    { model: 'sonnet', effort: 'high' },
    { model: 'opus[1m]', effort: 'max' },
    { model: 'claude-haiku-4-5-20251001', effort: null },
    { model: 'claude-opus-4-5@20251101', effort: 'xhigh' },
    { model: null, effort: 'low' },
    ModelPicks.NONE,
  ];

  // When
  const problems = picks.map(ModelPicks.problemWith);

  // Then
  assert.deepEqual(problems, [undefined, undefined, undefined, undefined, undefined, undefined]);
});

test('a model named like one of claude\'s options is turned down', () => {
  // Given
  const pick = { model: '--dangerously-skip-permissions', effort: null };

  // When
  const problem = ModelPicks.problemWith(pick);

  // Then
  assert.equal(problem, 'The app doesn\'t know the model "--dangerously-skip-permissions".');
});

test('an effort level claude doesn\'t take is turned down', () => {
  // Given
  const pick = { model: null, effort: 'ultra' };

  // When
  const problem = ModelPicks.problemWith(pick);

  // Then
  assert.equal(problem, 'The app doesn\'t know the effort level "ultra".');
});

test('claude starts with the model and effort level picked', () => {
  // Given
  const pick = { model: 'sonnet', effort: 'high' };

  // When
  const args = ModelPicks.args(pick);

  // Then
  assert.deepEqual(args, ['--model', 'sonnet', '--effort', 'high']);
});

test('with neither picked, claude starts with neither, so its settings choose', () => {
  // Given
  const pick = ModelPicks.NONE;

  // When
  const args = ModelPicks.args(pick);

  // Then
  assert.deepEqual(args, []);
});
