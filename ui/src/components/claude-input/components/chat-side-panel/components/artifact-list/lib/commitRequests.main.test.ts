// Tests for how what the page asks git about a commit is checked (commitRequests.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { CommitRequests } from './commitRequests.main.ts';

// An absolute path to a folder, as this system writes one.
const FOLDER = path.resolve('webapp');

test('a hash and absolute paths are taken as they are', () => {
  // Given
  const request = { sha: '3f2a9c1', folders: [FOLDER] };

  // When
  const checked = CommitRequests.checked(request);

  // Then
  assert.deepEqual(checked, { sha: '3f2a9c1', folders: [FOLDER] });
});

test('with no folders, git looks where the app started', () => {
  // Given
  const request = { sha: '3f2a9c1', folders: [] };

  // When
  const checked = CommitRequests.checked(request);

  // Then
  assert.deepEqual(checked, { sha: '3f2a9c1', folders: [process.cwd()] });
});

test("a hash that isn't one, such as an option git would take, isn't taken", () => {
  // Given
  const request = { sha: '--output=notes.txt', folders: [FOLDER] };

  // When
  const checked = CommitRequests.checked(request);

  // Then
  assert.equal(checked, undefined);
});

test("a folder that isn't an absolute path isn't taken", () => {
  // Given
  const request = { sha: '3f2a9c1', folders: ['webapp'] };

  // When
  const checked = CommitRequests.checked(request);

  // Then
  assert.equal(checked, undefined);
});

test("what isn't a request at all isn't taken", () => {
  // Given
  const request = 'git log';

  // When
  const checked = CommitRequests.checked(request);

  // Then
  assert.equal(checked, undefined);
});
