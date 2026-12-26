import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SlashCommandReplies } from './slashCommandReplies.main.ts';

test('reads a command with every field claude gives it', () => {
  // Given
  const commands = [{ name: 'compact', description: 'Clear the conversation', argumentHint: '<instructions>', aliases: ['summarize'], builtin: true }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.deepEqual(read, [{ name: 'compact', description: 'Clear the conversation', argumentHint: '<instructions>', aliases: ['summarize'], kind: 'builtin' }]);
});

test('tells a skill, a plugin skill and an MCP prompt apart', () => {
  // Given
  const commands = [{ name: 'write-tests' }, { name: 'github:open-pr' }, { name: 'issues:create (MCP)' }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.deepEqual(
    read.map((command) => [command.name, command.kind]),
    [
      ['write-tests', 'skill'],
      ['github:open-pr', 'plugin'],
      ['issues:create', 'mcp'],
    ],
  );
});

test('leaves out commands that only work in a terminal and internal ones', () => {
  // Given
  const commands = [{ name: 'color', builtin: true }, { name: '__remote-workflow', builtin: true }, { name: 'init', builtin: true }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.deepEqual(
    read.map((command) => command.name),
    ['init'],
  );
});

test('lists a command claude names twice once', () => {
  // Given
  const commands = [{ name: 'deep-research', builtin: true }, { name: 'deep-research' }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.equal(read.length, 1);
});

test('reads no commands from an answer that has no list', () => {
  // Given
  const commands = { name: 'compact' };

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.deepEqual(read, []);
});

test('leaves out an entry without a name and fills in missing fields', () => {
  // Given
  const commands = [null, { description: 'no name' }, { name: 'init', description: 7, aliases: ['a', 3] }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.deepEqual(read, [{ name: 'init', description: '', argumentHint: '', aliases: ['a'], kind: 'skill' }]);
});
