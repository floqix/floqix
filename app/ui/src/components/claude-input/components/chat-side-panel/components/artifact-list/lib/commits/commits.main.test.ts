// Tests for what the main process answers the page about a commit Claude made
// (commits.main.ts), when what the page sent is no request about one. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Commits } from './commits.main.ts';

// What the page could send in place of a request about a commit: an option of git's where
// its hash should be.
const NOT_A_COMMIT = { sha: '--all', folders: [] };

test('what asks about no commit finds no page', async () => {
  // When
  const page = await Commits.pageOf(NOT_A_COMMIT);

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test('what asks about no commit finds no message', async () => {
  // When
  const message = await Commits.messageOf(NOT_A_COMMIT);

  // Then
  assert.deepEqual(message, { unavailable: 'not-found' });
});
