import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SlashToken } from './slashToken.ts';

test('finds a command that starts the message', () => {
  // Given
  const text = '/comp';

  // When
  const token = SlashToken.at(text, 5);

  // Then
  assert.deepEqual(token, { start: 0, end: 5, query: 'comp', first: true });
});

test('finds a command typed after a space, which doesn’t start the message', () => {
  // Given
  const text = 'fix it /wri';

  // When
  const token = SlashToken.at(text, 11);

  // Then
  assert.deepEqual(token, { start: 7, end: 11, query: 'wri', first: false });
});

test('takes in the rest of the name after the cursor', () => {
  // Given
  const text = '/compact now';

  // When
  const token = SlashToken.at(text, 3);

  // Then
  assert.deepEqual(token, { start: 0, end: 8, query: 'compact', first: true });
});

test('takes a slash typed in front of a message as the start of its first word', () => {
  // Given
  const text = '/review my changes';

  // When
  const token = SlashToken.at(text, 1);

  // Then
  assert.deepEqual(token, { start: 0, end: 7, query: 'review', first: true });
});

test('finds none in a path, a word with a slash in it, or after a space', () => {
  // Given
  const cases: [string, number][] = [
    ['/etc/hosts', 10],
    ['/etc/hosts', 3],
    ['and/or', 6],
    ['/compact ', 9],
  ];

  // When
  const tokens = cases.map(([text, cursor]) => SlashToken.at(text, cursor));

  // Then
  assert.deepEqual(tokens, [undefined, undefined, undefined, undefined]);
});

test('takes a command on its own line after another as starting nothing', () => {
  // Given
  const text = 'hello\n/re';

  // When
  const token = SlashToken.at(text, 9);

  // Then
  assert.deepEqual(token, { start: 6, end: 9, query: 're', first: false });
});
