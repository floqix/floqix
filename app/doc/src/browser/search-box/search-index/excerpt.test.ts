import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Excerpt } from './excerpt.ts';
import { SearchQuery } from './searchQuery.ts';

// The line that the search shows of an entry with this text, with each word that matches in brackets.
function excerpt(text: string, typed: string, title = 'Tasks') {
  const entry = { title, place: 'Features', url: 'tasks/', text };
  return new Excerpt(entry, new SearchQuery(typed)).parts().map((part) => (part.isMatch ? `[${part.text}]` : part.text)).join('');
}

test('starts at a word a little before the one that someone typed', () => {
  // Given
  const text = 'Tasks are work for Claude that you write down once. Start one, and Claude works on it in a new session.';

  // When
  const line = excerpt(text, 'session');

  // Then
  assert.equal(line, '… works on it in a new [session].');
});

test('starts where the text does when the word is near its start, or nowhere in it', () => {
  // Given
  const typed = ['work', 'task'];

  // When
  const lines = typed.map((each) => excerpt('Write work down once.', each));

  // Then
  assert.deepEqual(lines, ['Write [work] down once.', 'Write work down once.']);
});

test('marks every word that someone typed, each whole', () => {
  // Given
  const text = 'Claude’s Docker container';

  // When
  const line = excerpt(text, "dock contain claude's");

  // Then
  assert.equal(line, '[Claude’s] [Docker] [container]');
});

test('goes to what someone typed as it is, before a word of it alone', () => {
  // Given
  const text = 'On the other side of the chat, which takes the rest of the window, there can be more: the side panel lists what Claude made.';

  // When
  const line = excerpt(text, 'side panel');

  // Then
  assert.equal(line, '… there can be more: the [side] [panel] lists what Claude made.');
});

test('goes to a word that the title lacks, before one that it has', () => {
  // Given
  const text = 'Docker has to be running before you start. Then sign in to Claude in your browser.';

  // When
  const line = excerpt(text, 'docker browser', 'Run Claude Code in Docker');

  // Then
  assert.equal(line, '… in to Claude in your [browser].');
});
