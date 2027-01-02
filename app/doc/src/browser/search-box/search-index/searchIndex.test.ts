import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchIndex } from './searchIndex.ts';

const INDEX = new SearchIndex([
  { title: 'Containers and SSH hosts', place: 'Features', url: 'hosts/', text: 'Run Claude Code in Docker or on a server.' },
  { title: 'Hosts page', place: 'Containers and SSH hosts', url: 'hosts/#page', text: 'Each host, with its status.' },
  { title: 'Tasks', place: 'Features', url: 'tasks/', text: "Claude's work, on any host." },
  { title: 'Connect the server', place: 'Run Claude Code over SSH', url: 'guides/ssh/#connect', text: 'Run the command as root.' },
]);

function found(typed: string) {
  return INDEX.find(typed).map(({ url }) => url);
}

test('finds what has every word, wherever it is, whatever its capitals', () => {
  // Given
  const typed = 'SSH command';

  // When
  const urls = found(typed);

  // Then
  assert.deepEqual(urls, ['guides/ssh/#connect']);
});

test('puts titles before places and places before text, and a page before a section', () => {
  // Given
  const typed = 'host';

  // When
  const urls = found(typed);

  // Then
  assert.deepEqual(urls, ['hosts/', 'hosts/#page', 'tasks/']);
});

test("leaves out a section that has the words only in its page's title", () => {
  // Given
  const typed = 'over';

  // When
  const urls = found(typed);

  // Then
  assert.deepEqual(urls, []);
});

test('finds a word in the singular, in part, and with a curly apostrophe', () => {
  // Given
  const typed = ['servers', 'dock', 'claude’s'];

  // When
  const urls = typed.map(found);

  // Then
  assert.deepEqual(urls, [['guides/ssh/#connect', 'hosts/'], ['hosts/'], ['tasks/']]);
});

test('finds nothing without a word, or when one of them is nowhere', () => {
  // Given
  const typed = ['', ' ?', 'host kubernetes'];

  // When
  const urls = typed.map(found);

  // Then
  assert.deepEqual(urls, [[], [], []]);
});

test('finds eight at most', () => {
  // Given
  const entries = Array.from({ length: 20 }, (_, position) => ({ title: `Page ${position}`, place: 'Features', url: `${position}/`, text: '' }));
  const index = new SearchIndex(entries);

  // When
  const results = index.find('page');

  // Then
  assert.equal(results.length, 8);
});
