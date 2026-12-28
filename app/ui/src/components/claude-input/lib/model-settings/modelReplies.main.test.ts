// Tests for what claude's answers say of the model it works with and the models it
// offers (modelReplies.main.ts), read from answers shaped as claude 2.1.332 and 2.1.353
// gave them in December 2026. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SettingsReply } from '../../../../lib/claude-client/interfaces/SettingsReply.main.ts';
import type { StreamMessage } from '../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import { ModelReplies } from './modelReplies.main.ts';

// Models as claude lists them in its answer to initialize: the aliases first, then older
// models by their IDs, marked with overflow when marked says so, as claude 2.1.353 marks
// them and 2.1.332 doesn't.
function models(marked: boolean) {
  const older = marked ? { overflow: true } : {};
  return [
    { value: 'default', resolvedModel: 'claude-opus-5-5', displayName: 'Default (recommended)', description: 'Opus 5.5 · For complex work and everyday tasks', supportedEffortLevels: ['low', 'medium', 'high', 'xhigh', 'max'] },
    { value: 'sonnet', resolvedModel: 'claude-sonnet-5-5', displayName: 'Sonnet 5.5', description: 'Most efficient for simpler tasks', supportedEffortLevels: ['low', 'medium', 'high', 'xhigh', 'max'] },
    { value: 'claude-opus-4-6', resolvedModel: 'claude-opus-4-6', displayName: 'Opus 4.6', description: 'For complex work and everyday tasks', supportedEffortLevels: ['low', 'medium', 'high', 'max'], ...older },
    { value: 'claude-haiku-4-5-20251001', resolvedModel: 'claude-haiku-4-5-20251001', displayName: 'Haiku 4.5', description: 'Fastest for quick answers', ...older },
  ];
}

test('the settings say the model by its name, and its effort level', () => {
  // Given
  const reply = { applied: { model: 'claude-opus-5-5', effort: 'high' } };

  // When
  const settings = ModelReplies.settingsOf(reply);

  // Then
  assert.deepEqual(settings, { model: 'Opus 5.5', effort: 'high', effortPinned: false });
});

test('CLAUDE_CODE_EFFORT_LEVEL in Claude Code\'s settings pins the effort level', () => {
  // Given
  const reply = { applied: { model: 'claude-opus-5-5', effort: 'max' }, effective: { env: { CLAUDE_CODE_EFFORT_LEVEL: 'max' } } };

  // When
  const settings = ModelReplies.settingsOf(reply);

  // Then
  assert.equal(settings?.effortPinned, true);
});

test('an answer that names no model gives no settings', () => {
  // Given
  const reply = { applied: { effort: 'high' } };

  // When
  const settings = ModelReplies.settingsOf(reply);

  // Then
  assert.equal(settings, undefined);
});

test('what claude applies is read by the names claude gives the model and the effort level', () => {
  // Given
  const reply = { applied: { model: 'claude-opus-5-6[1m]', effort: 'max' } };

  // When
  const applied = ModelReplies.appliedOf(reply);

  // Then
  assert.deepEqual(applied, { model: 'claude-opus-5-6[1m]', effort: 'max' });
});

test('a model without effort levels is applied without one', () => {
  // Given
  // As claude prints it, with null for the effort level, which a SettingsReply reads as missing.
  const reply: SettingsReply = JSON.parse('{"applied":{"model":"claude-haiku-4-5-20251001","effort":null}}');

  // When
  const applied = ModelReplies.appliedOf(reply);

  // Then
  assert.deepEqual(applied, { model: 'claude-haiku-4-5-20251001' });
});

test('a model that claude doesn\'t say the ID of runs the model it names', () => {
  // Given
  const reply = { models: [{ value: 'claude-opus-4-6', displayName: 'Opus 4.6' }] };

  // When
  const [opus] = ModelReplies.choicesOf(reply);

  // Then
  assert.equal(opus?.resolvedModel, 'claude-opus-4-6');
});

test('the model Claude Code\'s settings files name is read as they name it', () => {
  // Given
  const reply = { applied: { model: 'claude-opus-5-5' }, effective: { model: 'opus[1m]' } };

  // When
  const model = ModelReplies.settingsModelOf(reply);

  // Then
  assert.equal(model, 'opus[1m]');
});

test("ANTHROPIC_MODEL in Claude Code's settings outranks the model they name", () => {
  // Given
  const reply = { applied: { model: 'claude-haiku-5-5' }, effective: { model: 'sonnet', env: { ANTHROPIC_MODEL: 'haiku' } } };

  // When
  const model = ModelReplies.settingsModelOf(reply);

  // Then
  assert.equal(model, 'haiku');
});

test("settings that name no model give claude's own default", () => {
  // Given
  const reply = { applied: { model: 'claude-opus-5-5' }, effective: {} };

  // When
  const model = ModelReplies.settingsModelOf(reply);

  // Then
  assert.equal(model, 'default');
});

test('a model claude offers has the ID of the one it runs, and any other the name it was given', () => {
  // Given
  const reply = { models: models(true) };

  // When
  const ids = ['default', 'sonnet', 'claude-opus-4-8', 'opus[1m]'].map((name) => ModelReplies.idOf(name, reply));

  // Then
  assert.deepEqual(ids, ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-opus-4-8', 'opus[1m]']);
});

test('a turn runs on the model that claude names as it starts it, and then on the one it falls back to', () => {
  // Given
  const messages: StreamMessage[] = [
    { type: 'system', subtype: 'init', model: 'claude-opus-5-5' },
    { type: 'system', subtype: 'model_fallback', fallback_model: 'claude-sonnet-5-5' },
    { type: 'system', subtype: 'model_refusal_fallback', fallback_model: 'claude-opus-4-8' },
    { type: 'system', subtype: 'status' },
    { type: 'assistant', message: { model: 'claude-opus-5-5', content: [] } },
  ];

  // When
  const models = messages.map((message) => ModelReplies.turnModelOf(message));

  // Then
  assert.deepEqual(models, ['Opus 5.5', 'Sonnet 5.5', 'Opus 4.8', undefined, undefined]);
});

test("one of Claude's own messages was written by the model it names", () => {
  // Given
  const message: StreamMessage = { type: 'assistant', message: { model: 'claude-opus-4-8', content: [] } };

  // When
  const writer = ModelReplies.writerOf(message);

  // Then
  assert.equal(writer, 'Opus 4.8');
});

test("a subagent's message, a command's output and your own message have no writer", () => {
  // Given
  const messages: StreamMessage[] = [
    { type: 'assistant', parent_tool_use_id: 'agent-1', message: { model: 'claude-haiku-5-5', content: [] } },
    { type: 'assistant', message: { model: '<synthetic>', content: [] } },
    { type: 'user', message: { content: 'Hello' } },
  ];

  // When
  const writers = messages.map((message) => ModelReplies.writerOf(message));

  // Then
  assert.deepEqual(writers, [undefined, undefined, undefined]);
});

test('each model claude offers comes with the model it runs and its effort levels', () => {
  // Given
  const reply = { models: models(true) };

  // When
  const [, sonnet] = ModelReplies.choicesOf(reply);

  // Then
  const expected = { value: 'sonnet', name: 'Sonnet 5.5', runs: 'Sonnet 5.5', resolvedModel: 'claude-sonnet-5-5', description: 'Most efficient for simpler tasks', levels: ['low', 'medium', 'high', 'xhigh', 'max'], older: false };
  assert.deepEqual(sonnet, expected);
});

test('the models claude marks to fold away are the older ones', () => {
  // Given
  const reply = { models: models(true) };

  // When
  const older = ModelReplies.choicesOf(reply).map((choice) => choice.older);

  // Then
  assert.deepEqual(older, [false, false, true, true]);
});

test('from a claude that marks none, the models named by their IDs are the older ones', () => {
  // Given
  const reply = { models: models(false) };

  // When
  const older = ModelReplies.choicesOf(reply).map((choice) => choice.older);

  // Then
  assert.deepEqual(older, [false, false, true, true]);
});

test('a model with no effort levels has none', () => {
  // Given
  const reply = { models: models(true) };

  // When
  const haiku = ModelReplies.choicesOf(reply).at(-1);

  // Then
  assert.deepEqual(haiku?.levels, []);
});

test('what claude doesn\'t describe as a model is left out', () => {
  // Given
  const reply = { models: [null, 'sonnet', { value: 'opus' }, { displayName: 'Fable 5.2' }, ...models(true).slice(1, 2)] };

  // When
  const values = ModelReplies.choicesOf(reply).map((choice) => choice.value);

  // Then
  assert.deepEqual(values, ['sonnet']);
});
