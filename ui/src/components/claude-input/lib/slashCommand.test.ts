// Tests for telling a slash command from a message to the agent, and /rename from the
// others (slashCommand.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SlashCommand } from './slashCommand.ts';

test('a slash command runs on its own or with words after it', () => {
  // Given
  const texts = ['/compact', '/rename Garden notes', '/plugin:review 12', '  /compact\n'];

  // When
  const matches = texts.map(SlashCommand.matches);

  // Then
  assert.deepEqual(matches, [true, true, true, true]);
});

test('a path, or a message that only mentions a command, is said to the agent', () => {
  // Given
  const texts = ['/etc/hosts', 'Run /compact once this is done', '/', ''];

  // When
  const matches = texts.map(SlashCommand.matches);

  // Then
  assert.deepEqual(matches, [false, false, false, false]);
});

test('only /rename, with a name or without, renames the session', () => {
  // Given
  const texts = ['/rename', '/rename Garden notes', '  /rename\n', '/renamed', '/compact', 'Please rename it'];

  // When
  const renames = texts.map(SlashCommand.isRename);

  // Then
  assert.deepEqual(renames, [true, true, true, false, false, false]);
});
