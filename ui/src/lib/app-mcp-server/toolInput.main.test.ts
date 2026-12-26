// Tests for the arguments Claude calls one of the app's own tools with
// (toolInput.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ToolInput } from './toolInput.main.ts';

test('a text comes without the spaces around it, and one that is missing, empty or no text at all is none', () => {
  // Given
  const input = new ToolInput({ project: ' shop-api ', state: '  ', search: 12, reason: null });

  // When
  const texts = ['project', 'state', 'search', 'reason', 'missing'].map((name) => input.text(name));

  // Then
  assert.deepEqual(texts, ['shop-api', undefined, undefined, undefined, undefined]);
});

test('a flag is on only when it is true', () => {
  // Given
  const input = new ToolInput({ all: true, off: false, word: 'true' });

  // When
  const flags = ['all', 'off', 'word', 'missing'].map((name) => input.flag(name));

  // Then
  assert.deepEqual(flags, [true, false, false, false]);
});

test('a call with no arguments, or with something other than an object, gives none', () => {
  // Given
  const inputs = [undefined, null, 'shop-api', ['shop-api']];

  // When
  const texts = inputs.map((input) => new ToolInput(input).text('project'));

  // Then
  assert.deepEqual(texts, [undefined, undefined, undefined, undefined]);
});
