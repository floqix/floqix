// Tests for the model and effort level the mock claude applies (mockModelSettings.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockModelSettings } from './mockModelSettings.main.ts';
import { RecordedTurns } from './recordedTurns.main.ts';

// The level the mock works at in these tests when nothing sets one.
const DEFAULT_EFFORT = 'xhigh';

test('started with neither --model nor --effort, it applies the default model at the default level', () => {
  // Given
  const settings = new MockModelSettings([], {}, DEFAULT_EFFORT);

  // When
  const applied = settings.applied();

  // Then
  assert.deepEqual(applied, { model: RecordedTurns.MODEL, effort: DEFAULT_EFFORT });
});

test('started with --model and --effort, it applies the model by its ID at that level', () => {
  // Given
  const settings = new MockModelSettings(['--model', 'sonnet', '--effort', 'low'], {}, DEFAULT_EFFORT);

  // When
  const applied = settings.applied();

  // Then
  assert.deepEqual(applied, { model: 'claude-sonnet-5-5', effort: 'low' });
});

test("started with neither in a project whose settings give both, it applies the settings' model by its ID, at their level", () => {
  // Given
  const settings = new MockModelSettings([], { model: 'sonnet', effortLevel: 'low' }, DEFAULT_EFFORT);

  // When
  const applied = settings.applied();

  // Then
  assert.deepEqual(applied, { model: 'claude-sonnet-5-5', effort: 'low' });
});

test("started with --model and --effort, it applies those rather than its project's settings", () => {
  // Given
  const settings = new MockModelSettings(['--model', 'haiku', '--effort', 'high'], { model: 'sonnet', effortLevel: 'low' }, DEFAULT_EFFORT);

  // When
  const applied = settings.applied();

  // Then
  assert.deepEqual(applied, { model: 'claude-haiku-5-5', effort: 'high' });
});

test('switched to a model by its alias, it says the model by its ID', () => {
  // Given
  const settings = new MockModelSettings([], {}, DEFAULT_EFFORT);

  // When
  const model = settings.setModel('haiku');

  // Then
  assert.equal(model, 'claude-haiku-5-5');
});

test("switched to no effort level, it goes to the default one, whatever its project's settings give", () => {
  // Given
  const settings = new MockModelSettings(['--effort', 'low'], { effortLevel: 'medium' }, DEFAULT_EFFORT);

  // When
  settings.setEffort();

  // Then
  assert.equal(settings.applied().effort, DEFAULT_EFFORT);
});

test("while its project's settings set CLAUDE_CODE_EFFORT_LEVEL, it works at that level, whichever it's started with or switched to", () => {
  // Given
  const settings = new MockModelSettings(['--effort', 'low'], { pinnedEffort: 'high' }, DEFAULT_EFFORT);
  const started = settings.applied().effort;

  // When
  settings.setEffort('medium');

  // Then
  assert.deepEqual([started, settings.applied().effort], ['high', 'high']);
});

test('/effort low printed in a turn switches it to low', () => {
  // Given
  const settings = new MockModelSettings([], {}, DEFAULT_EFFORT);

  // When
  settings.commandRan({ command: 'effort', args: 'low' });

  // Then
  assert.equal(settings.applied().effort, 'low');
});

test("/effort auto printed in a turn takes it to the default level, whatever its project's settings give", () => {
  // Given
  const settings = new MockModelSettings(['--effort', 'low'], { effortLevel: 'medium' }, DEFAULT_EFFORT);

  // When
  settings.commandRan({ command: 'effort', args: 'auto' });

  // Then
  assert.equal(settings.applied().effort, DEFAULT_EFFORT);
});

test('/model sonnet printed in a turn switches it to Sonnet, by its ID', () => {
  // Given
  const settings = new MockModelSettings([], {}, DEFAULT_EFFORT);

  // When
  settings.commandRan({ command: 'model', args: ' sonnet ' });

  // Then
  assert.equal(settings.applied().model, 'claude-sonnet-5-5');
});

test('/model with nothing after it, which only shows the model, switches nothing', () => {
  // Given
  const settings = new MockModelSettings(['--model', 'opus', '--effort', 'low'], {}, DEFAULT_EFFORT);

  // When
  settings.commandRan({ command: 'model', args: '' });

  // Then
  assert.deepEqual(settings.applied(), { model: 'claude-opus-5-5', effort: 'low' });
});
