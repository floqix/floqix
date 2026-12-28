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

test('the menu lists a skill that comes with the app by its short name, and finds it by its full one', () => {
  // Given
  const commands = [{ name: 'floqix:task', description: '(floqix) Create a task', argumentHint: '<what to do>', aliases: ['task'] }];

  // When
  const read = SlashCommandReplies.menuCommandsOf(commands);

  // Then
  assert.deepEqual(read, [{ name: 'task', description: '(floqix) Create a task', argumentHint: '<what to do>', aliases: ['floqix:task'], kind: 'plugin' }]);
});

test('the menu keeps the full name of a skill that comes with the app when another command has its short one', () => {
  // Given
  const commands = [{ name: 'task' }, { name: 'floqix:task' }];

  // When
  const read = SlashCommandReplies.menuCommandsOf(commands);

  // Then
  assert.deepEqual(
    read.map((command) => command.name),
    ['task', 'floqix:task'],
  );
});

test("the menu keeps the full name of another plugin's skill", () => {
  // Given
  const commands = [{ name: 'github:open-pr', aliases: ['open-pr'] }];

  // When
  const read = SlashCommandReplies.menuCommandsOf(commands);

  // Then
  assert.deepEqual(
    read.map((command) => command.name),
    ['github:open-pr'],
  );
});

test("a task's page has a skill that comes with the app by its full name", () => {
  // Given
  const commands = [{ name: 'floqix:task', aliases: ['task'] }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.deepEqual(
    read.map((command) => command.name),
    ['floqix:task'],
  );
});

test('a command that claude describes for menus too shows that description', () => {
  // Given
  const commands = [{ name: 'code-review', description: 'Review the current diff. Use it when asked for a review.', menuDescription: 'Review the current diff', builtin: true }];

  // When
  const read = SlashCommandReplies.commandsOf(commands);

  // Then
  assert.equal(read[0].description, 'Review the current diff');
});

test("the skills are yours, a project's, plugins' and those that come with Claude Code, but not its other commands or MCP servers' prompts", () => {
  // Given
  const commands = [
    { name: 'write-tests', source: 'project' },
    { name: 'notes:sum-up' },
    { name: 'compact', builtin: true },
    { name: 'code-review', builtin: true, menuDescription: 'Review the current diff' },
    { name: 'deep-research', builtin: true, source: 'workflow' },
    { name: 'init', builtin: true },
    { name: 'security-review', builtin: true },
    { name: 'calendar:schedule (MCP)' },
  ];

  // When
  const read = SlashCommandReplies.skillsOf(commands);

  // Then
  assert.deepEqual(
    read.map((command) => [command.name, command.kind]),
    [
      ['write-tests', 'skill'],
      ['notes:sum-up', 'plugin'],
      ['code-review', 'builtin'],
      ['deep-research', 'builtin'],
      ['init', 'builtin'],
      ['security-review', 'builtin'],
    ],
  );
});

test("an answer that isn't as claude gives it has no skills", () => {
  // Given
  const answers = [undefined, { name: 'write-tests' }, [null, 'write-tests', { description: 'no name' }, { name: 7 }]];

  // When
  const read = answers.map(SlashCommandReplies.skillsOf);

  // Then
  assert.deepEqual(read, [[], [], []]);
});
