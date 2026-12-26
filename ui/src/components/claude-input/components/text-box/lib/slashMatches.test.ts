import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SlashCommand } from '../../../../../lib/bridge.ts';
import { SlashMatches } from './slashMatches.ts';

function command(name: string, rest: Partial<SlashCommand> = {}): SlashCommand {
  return { name, description: '', argumentHint: '', aliases: [], kind: 'builtin', ...rest };
}

const COMMANDS = [
  command('usage', { aliases: ['cost'] }),
  command('add-dir', { description: 'Add a working directory' }),
  command('compact'),
  command('context'),
  command('github:open-pr', { kind: 'plugin' }),
];

test('lists every command in claude’s order with nothing typed', () => {
  // Given
  const query = '';

  // When
  const names = SlashMatches.of(COMMANDS, query).map((match) => match.command.name);

  // Then
  assert.deepEqual(names, ['usage', 'add-dir', 'compact', 'context', 'github:open-pr']);
});

test('matches from the start of a name, then of an alias', () => {
  // Given
  const query = 'co';

  // When
  const names = SlashMatches.of(COMMANDS, query).map((match) => match.command.name);

  // Then
  assert.deepEqual(names, ['compact', 'context', 'usage']);
});

test('matches a name typed without its separators', () => {
  // Given
  const query = 'adddir';

  // When
  const names = SlashMatches.of(COMMANDS, query).map((match) => match.command.name);

  // Then
  assert.deepEqual(names, ['add-dir']);
});

test('matches from the start of a word in a name', () => {
  // Given
  const query = 'open';

  // When
  const names = SlashMatches.of(COMMANDS, query).map((match) => match.command.name);

  // Then
  assert.deepEqual(names, ['github:open-pr']);
});

test('matches an alias, saying which', () => {
  // Given
  const query = 'cost';

  // When
  const matches = SlashMatches.of(COMMANDS, query);

  // Then
  assert.deepEqual(matches, [{ command: COMMANDS[0], tier: 1, alias: 'cost' }]);
});

test('lists a command matched only in its description', () => {
  // Given
  const query = 'working';

  // When
  const tiers = SlashMatches.of(COMMANDS, query).map((match) => [match.command.name, match.tier]);

  // Then
  assert.deepEqual(tiers, [['add-dir', 2]]);
});

test('picks the first match from the start of a name', () => {
  // Given
  const matches = SlashMatches.of(COMMANDS, 'con');

  // When
  const picked = SlashMatches.picked(matches, 'con');

  // Then
  assert.equal(picked?.command.name, 'context');
});

test('picks nothing when the best match is only inside a name or a description', () => {
  // Given
  const matches = SlashMatches.of(COMMANDS, 'working');

  // When
  const picked = SlashMatches.picked(matches, 'working');

  // Then
  assert.equal(picked, undefined);
});
