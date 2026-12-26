// Tests for one thing in a turn of a conversation, as Claude reads it (turnEntry.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TurnEntry } from './turnEntry.main.ts';

test('what was said comes whole, with what goes beside it', () => {
  // Given
  const entry = TurnEntry.said('user', 'Water the new beds', { files: ['beds.png'] });

  // When
  const shown = entry.shown(100);

  // Then
  assert.deepEqual(shown, { user: 'Water the new beds', files: ['beds.png'] });
});

test('a text longer than it may be says how much of it is left out', () => {
  // Given
  const entry = TurnEntry.said('claude', 'x'.repeat(120));

  // When
  const shown = entry.shown(100);

  // Then
  assert.deepEqual(shown, { claude: 'x'.repeat(100), charactersLeftOut: 20 });
});

test('a call has its first 300 characters at most, however many there is room for', () => {
  // Given
  const entry = TurnEntry.call(`Bash: ${'x'.repeat(400)}`, 'failed');

  // When
  const shown = entry.shown(1000);

  // Then
  assert.deepEqual(shown, { tool: `Bash: ${'x'.repeat(294)}`, charactersLeftOut: 106, state: 'failed' });
});

test('the words searched for come with 150 characters on each side, in capitals or not', () => {
  // Given
  const entry = TurnEntry.said('claude', `${'a'.repeat(200)}Rate Limit${'b'.repeat(200)}`);

  // When
  const around = entry.around('rate limit');

  // Then
  assert.deepEqual(around, { claude: `…${'a'.repeat(150)}Rate Limit${'b'.repeat(150)}…` });
});

test('words near both ends of a text come with all of it, and words it does not have with nothing', () => {
  // Given
  const entry = TurnEntry.note('Add a rate limit first.');

  // When
  const around = ['rate limit', 'login'].map((words) => entry.around(words));

  // Then
  assert.deepEqual(around, [{ claude: 'Add a rate limit first.' }, undefined]);
});
