// Tests for what the pickers under a chat's text box show (chatModels.ts): what the chat's
// claude says it works with, or else what its next message goes with. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ClaudeSettings, ModelChoice } from '../../../../../lib/bridge.ts';
import { ChatModels } from './chatModels.ts';

// What claude offers, as it lists the models: Default, which runs Opus 5.5 here, Sonnet,
// Opus 4.8, which has fewer effort levels here, and Haiku 4.5, which has none.
const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];
const CHOICES: ModelChoice[] = [
  { value: 'default', name: 'Default (recommended)', runs: 'Opus 5.5', resolvedModel: 'claude-opus-5-5', description: '', levels: LEVELS, older: false },
  { value: 'sonnet', name: 'Sonnet 5.5', runs: 'Sonnet 5.5', resolvedModel: 'claude-sonnet-5-5', description: '', levels: LEVELS, older: false },
  { value: 'claude-opus-4-8', name: 'Opus 4.8', runs: 'Opus 4.8', resolvedModel: 'claude-opus-4-8', description: '', levels: ['low', 'medium', 'high'], older: true },
  { value: 'claude-haiku-4-5', name: 'Haiku 4.5', runs: 'Haiku 4.5', resolvedModel: 'claude-haiku-4-5', description: '', levels: [], older: true },
];

// What Claude Code's settings give where the chat's claude works, as claude says there.
const DEFAULTS: ClaudeSettings = { model: 'Opus 5.5', effort: 'medium', effortPinned: false };

test('nothing is known until claude has said', () => {
  // Given
  const models = new ChatModels({}, []);

  // When
  const known = models.known();

  // Then
  assert.equal(known, false);
});

test("the model and effort level are those the chat's claude says it works with, for the pick", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.6', effort: 'max', effortPinned: false }, pick: { model: 'opus' } };
  const models = new ChatModels({ model: 'opus' }, CHOICES, DEFAULTS, inUse);

  // When
  const shown = { model: models.model(), effort: models.effort()?.value };

  // Then
  assert.deepEqual(shown, { model: 'Opus 5.6', effort: 'max' });
});

test('once another model is picked, the model is the one picked, as claude offers it', () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'medium', effortPinned: false }, pick: {} };
  const models = new ChatModels({ model: 'sonnet' }, CHOICES, DEFAULTS, inUse);

  // When
  const model = models.model();

  // Then
  assert.equal(model, 'Sonnet 5.5');
});

test("once another level is picked, the effort level is the one picked, not the one the chat's claude said", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'medium', effortPinned: false }, pick: {} };
  const models = new ChatModels({ effort: 'low' }, CHOICES, DEFAULTS, inUse);

  // When
  const effort = models.effort();

  // Then
  assert.equal(effort?.value, 'low');
});

test("before the chat's claude has said, Default is the model Claude Code's settings give where it works", () => {
  // Given
  const models = new ChatModels({}, CHOICES, DEFAULTS);

  // When
  const shown = { model: models.model(), effort: models.effort()?.value };

  // Then
  assert.deepEqual(shown, { model: 'Opus 5.5', effort: 'medium' });
});

test("Default is the model Claude Code's settings give, while the chat's claude works on with another", () => {
  // Given
  const inUse = { settings: { model: 'Opus 4.8', effort: 'high', effortPinned: false }, pick: {} };
  const models = new ChatModels({}, CHOICES, DEFAULTS, inUse);

  // When
  const shown = { model: models.model(), defaultModel: models.defaultModel() };

  // Then
  assert.deepEqual(shown, { model: 'Opus 4.8', defaultModel: 'Opus 5.5' });
});

test("until claude has said what the settings give, Default is the model the chat's claude works with while it has none picked", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.6', effort: 'max', effortPinned: false }, pick: { effort: 'max' } };
  const models = new ChatModels({}, [], undefined, inUse);

  // When
  const model = models.defaultModel();

  // Then
  assert.equal(model, 'Opus 5.6');
});

test("while another model writes Claude's answer, it's the writer", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'medium', effortPinned: false }, pick: {}, writer: 'Opus 4.8' };
  const models = new ChatModels({}, CHOICES, DEFAULTS, inUse);

  // When
  const writer = models.writer();

  // Then
  assert.equal(writer, 'Opus 4.8');
});

test("once another model is picked, there's no writer, as the model that shows is the next message's", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'medium', effortPinned: false }, pick: {}, writer: 'Opus 4.8' };
  const models = new ChatModels({ model: 'sonnet' }, CHOICES, DEFAULTS, inUse);

  // When
  const writer = models.writer();

  // Then
  assert.equal(writer, undefined);
});

test("the effort levels are those of the model the chat's claude says it works with", () => {
  // Given
  const inUse = { settings: { model: 'Opus 4.8', effort: 'high', effortPinned: false }, pick: {} };
  const models = new ChatModels({}, CHOICES, DEFAULTS, inUse);

  // When
  const levels = models.levels();

  // Then
  assert.deepEqual(levels, ['low', 'medium', 'high']);
});

test("a model the chat's claude says works without an effort level has no levels", () => {
  // Given
  const inUse = { settings: { model: 'Haiku 4.5', effortPinned: false }, pick: { model: 'claude-haiku-4-5' } };
  const models = new ChatModels({ model: 'claude-haiku-4-5' }, CHOICES, DEFAULTS, inUse);

  // When
  const levels = models.levels();

  // Then
  assert.deepEqual(levels, []);
});

test('a level that CLAUDE_CODE_EFFORT_LEVEL sets is the effort level, whatever is picked', () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'max', effortPinned: true }, pick: {} };
  const models = new ChatModels({ effort: 'low' }, CHOICES, DEFAULTS, inUse);

  // When
  const effort = models.effort();

  // Then
  assert.equal(effort?.value, 'max');
});

test("a level that CLAUDE_CODE_EFFORT_LEVEL sets in the environment there, which only claude started to say can tell, is the effort level too", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'max', effortPinned: false }, pick: {} };
  const models = new ChatModels({ effort: 'low' }, CHOICES, { ...DEFAULTS, effort: 'max', effortPinned: true }, inUse);

  // When
  const shown = { effort: models.effort()?.value, effortPinned: models.effortPinned() };

  // Then
  assert.deepEqual(shown, { effort: 'max', effortPinned: true });
});

test("a level that CLAUDE_CODE_EFFORT_LEVEL sets there now is the next message's, whatever level the chat's claude last worked at", () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'low', effortPinned: false }, pick: { effort: 'low' } };
  const models = new ChatModels({ model: 'sonnet', effort: 'low' }, CHOICES, { ...DEFAULTS, effort: 'max', effortPinned: true }, inUse);

  // When
  const effort = models.effort();

  // Then
  assert.equal(effort?.value, 'max');
});

test('a model that hasn\'t the level that CLAUDE_CODE_EFFORT_LEVEL sets works at the highest it has below it', () => {
  // Given
  const models = new ChatModels({ model: 'claude-opus-4-8', effort: 'low' }, CHOICES, { ...DEFAULTS, effort: 'max', effortPinned: true });

  // When
  const effort = models.effort();

  // Then
  assert.equal(effort?.value, 'high');
});

test('a model claude doesn\'t describe has every level, as before it has said what it offers', () => {
  // Given
  const inUse = { settings: { model: 'Opus 5.5', effort: 'max', effortPinned: false }, pick: {} };
  const models = new ChatModels({}, [], undefined, inUse);

  // When
  const levels = models.levels();

  // Then
  assert.deepEqual(levels, LEVELS);
});
