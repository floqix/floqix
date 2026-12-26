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

test('a text that may be empty is empty when it is, and one that is missing or no text at all is none', () => {
  // Given
  const input = new ToolInput({ project: ' shop-api ', state: '  ', search: 12, reason: null, turn: '' });

  // When
  const texts = ['project', 'state', 'search', 'reason', 'turn', 'missing'].map((name) => input.textOrEmpty(name));

  // Then
  assert.deepEqual(texts, ['shop-api', '', undefined, undefined, '', undefined]);
});

test('an array of texts comes without what is empty or no text, and so does one text by itself', () => {
  // Given
  const input = new ToolInput({ ids: [' T-12 ', '', 13, null, 'T-14'], one: 'T-12', none: [], number: 12 });

  // When
  const texts = ['ids', 'one', 'none', 'number', 'missing'].map((name) => input.texts(name));

  // Then
  assert.deepEqual(texts, [['T-12', 'T-14'], ['T-12'], [], [], []]);
});

test('a whole number comes as one, written in digits in a string too, and anything else is none', () => {
  // Given
  const input = new ToolInput({ turn: 12, before: ' 7 ', half: 1.5, below: '-3', word: 'last', empty: '' });

  // When
  const numbers = ['turn', 'before', 'half', 'below', 'word', 'empty', 'missing'].map((name) => input.integer(name));

  // Then
  assert.deepEqual(numbers, [12, 7, undefined, undefined, undefined, undefined, undefined]);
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
