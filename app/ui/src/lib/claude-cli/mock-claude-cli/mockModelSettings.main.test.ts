// Tests for the model and effort level the mock claude applies (mockModelSettings.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockModelSettings } from './mockModelSettings.main.ts';
import { RecordedTurns } from './recordedTurns.main.ts';

// The level Claude Code's settings give the mock in these tests.
const SETTINGS_EFFORT = 'xhigh';

test('started with neither --model nor --effort, it applies the default model at the level its settings give', () => {
  // Given
  const settings = new MockModelSettings([], SETTINGS_EFFORT);

  // When
  const applied = settings.applied();

  // Then
  assert.deepEqual(applied, { model: RecordedTurns.MODEL, effort: SETTINGS_EFFORT });
});

test('started with --model and --effort, it applies the model by its ID at that level', () => {
  // Given
  const settings = new MockModelSettings(['--model', 'sonnet', '--effort', 'low'], SETTINGS_EFFORT);

  // When
  const applied = settings.applied();

  // Then
  assert.deepEqual(applied, { model: 'claude-sonnet-5-5', effort: 'low' });
});

test('switched to a model by its alias, it says the model by its ID', () => {
  // Given
  const settings = new MockModelSettings([], SETTINGS_EFFORT);

  // When
  const model = settings.setModel('haiku');

  // Then
  assert.equal(model, 'claude-haiku-5-5');
});

test('switched to no effort level, it goes back to the one its settings give', () => {
  // Given
  const settings = new MockModelSettings(['--effort', 'low'], SETTINGS_EFFORT);

  // When
  settings.setEffort();

  // Then
  assert.equal(settings.applied().effort, SETTINGS_EFFORT);
});

test('/effort low printed in a turn switches it to low', () => {
  // Given
  const settings = new MockModelSettings([], SETTINGS_EFFORT);

  // When
  settings.commandRan({ command: 'effort', args: 'low' });

  // Then
  assert.equal(settings.applied().effort, 'low');
});

test('/effort auto printed in a turn takes it back to the level its settings give', () => {
  // Given
  const settings = new MockModelSettings(['--effort', 'low'], SETTINGS_EFFORT);

  // When
  settings.commandRan({ command: 'effort', args: 'auto' });

  // Then
  assert.equal(settings.applied().effort, SETTINGS_EFFORT);
});

test('/model sonnet printed in a turn switches it to Sonnet, by its ID', () => {
  // Given
  const settings = new MockModelSettings([], SETTINGS_EFFORT);

  // When
  settings.commandRan({ command: 'model', args: ' sonnet ' });

  // Then
  assert.equal(settings.applied().model, 'claude-sonnet-5-5');
});

test('/model with nothing after it, which only shows the model, switches nothing', () => {
  // Given
  const settings = new MockModelSettings(['--model', 'opus', '--effort', 'low'], SETTINGS_EFFORT);

  // When
  settings.commandRan({ command: 'model', args: '' });

  // Then
  assert.deepEqual(settings.applied(), { model: 'claude-opus-5-5', effort: 'low' });
});
