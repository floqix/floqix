// Tests for saying why a commit's page can't be opened (commitPageNote.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CommitPage } from '../../../../../../../lib/bridge.ts';
import { CommitPageNote } from './commitPageNote.ts';

test('a commit with a page has no note, and one without says why', () => {
  // Given
  const pages: (CommitPage | undefined)[] = [
    { url: 'https://github.com/acme/webapp/commit/3f2a9c1', onGitHub: true },
    { unavailable: 'not-pushed' },
    { unavailable: 'no-remote' },
    { unavailable: 'not-found' },
    undefined,
  ];

  // When
  const notes = pages.map((page) => CommitPageNote.of(page, undefined));

  // Then
  assert.deepEqual(notes, [undefined, 'Not pushed yet', 'No remote to open it on', "Couldn't find this commit", 'Checking…']);
});

test("a commit in a chat on a host says the app can't check there yet", () => {
  // Given
  const host = 'devbox';

  // When
  const note = CommitPageNote.of(undefined, host);

  // Then
  assert.equal(note, "Can't check commits on devbox yet");
});
