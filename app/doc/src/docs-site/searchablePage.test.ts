import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Page } from './pages/page/page.ts';
import { SearchablePage } from './searchablePage.ts';

test('is the page, then each of its headings with what is under it', () => {
  // Given
  const page = new Page('tasks.md', '# Tasks\n\nWork for Claude.\n');
  const html = '<p>The list.</p>\n<h2 id="status">Status &amp; priority</h2>\n<dl><div><dt>Done</dt><dd>Nothing is <b>left</b>.</dd></div></dl>\n<h3 id="sort">Sort</h3>\n<p>Click a header.</p>\n';

  // When
  const entries = new SearchablePage(page, 'In the app', html).entries();

  // Then
  assert.deepEqual(entries, [
    { title: 'Tasks', place: 'In the app', url: 'tasks/', text: 'Work for Claude. The list.' },
    { title: 'Status & priority', place: 'Tasks', url: 'tasks/#status', text: 'Done · Nothing is left.' },
    { title: 'Sort', place: 'Tasks', url: 'tasks/#sort', text: 'Click a header.' },
  ]);
});

test('has nothing of its first section in the page itself when it starts with a heading', () => {
  // Given
  const page = new Page('hosts/ssh-hosts.md', '# SSH\n\nYour servers.\n');

  // When
  const [itself] = new SearchablePage(page, 'Hosts', '<h2 id="need">What you need</h2>\n<p>A server.</p>\n').entries();

  // Then
  assert.deepEqual(itself, { title: 'SSH', place: 'Hosts', url: 'hosts/ssh-hosts/', text: 'Your servers.' });
});
