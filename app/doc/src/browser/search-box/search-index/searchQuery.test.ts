import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchQuery } from './searchQuery.ts';

test('looks for the words of a question that say what it is about', () => {
  // Given
  const typed = ['How do I remove a host?', 'sign in', 'to', ' ? '];

  // When
  const words = typed.map((each) => new SearchQuery(each).words);

  // Then
  assert.deepEqual(words, [['remove', 'host'], ['sign'], ['to'], []]);
});

test('looks for a plural as one of it', () => {
  // Given
  const typed = 'Servers, Claude’s DNS';

  // When
  const { words } = new SearchQuery(typed);

  // Then
  assert.deepEqual(words, ['server', "claude'", 'dns']);
});

test('finds a word where one of the text starts with it, and not inside one', () => {
  // Given
  const text = 'The side panel, beside a chat in Docker: Claude’s API_KEY';

  // When
  const found = ['side', 'dock', "claude'", 'key', 'hat'].map((word) => SearchQuery.isIn(text, word));

  // Then
  assert.deepEqual(found, [true, true, true, true, false]);
});

test('finds a word with characters that mean something in a regular expression', () => {
  // Given
  const text = 'Press Ctrl+K, or add --web (or nothing) to ~/.claude.';

  // When
  const found = ['ctrl+k', '--web', '(or', '~/.claude', 'ctrl.k'].map((word) => SearchQuery.isIn(text, word));

  // Then
  assert.deepEqual(found, [true, true, true, true, false]);
});
