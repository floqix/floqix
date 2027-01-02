// Tests for what the main process answers the page about a commit Claude made
// (commits.main.ts), when what the page sent is no request about one. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Commits } from './commits.main.ts';

test('what asks about no commit finds no page', async () => {
  // Given
  // An option of git's where the commit's hash should be.
  const request = { sha: '--all', folders: [] };

  // When
  const page = await Commits.pageOf(request);

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test('what asks about no commit finds no message', async () => {
  // Given
  // An option of git's where the commit's hash should be.
  const request = { sha: '--all', folders: [] };

  // When
  const message = await Commits.messageOf(request);

  // Then
  assert.deepEqual(message, { unavailable: 'not-found' });
});
