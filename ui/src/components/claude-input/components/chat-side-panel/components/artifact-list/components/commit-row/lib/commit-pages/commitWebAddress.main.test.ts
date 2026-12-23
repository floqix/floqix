// Tests for the address of a commit's page on the site a git remote is on
// (commitWebAddress.main.ts), from each way git writes a remote's address. npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommitWebAddress } from './commitWebAddress.main.ts';

// A commit's full hash.
const HASH = '3f2a9c1e5b7d4f6a8c0e2b4d6f8a0c2e4b6d8f0a';

test("a GitHub remote's HTTPS address gives the commit's page on GitHub", () => {
  // Given
  const remote = 'https://github.com/acme/webapp.git';

  // When
  const page = CommitWebAddress.pageOf(remote, HASH);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${HASH}`, onGitHub: true });
});

test("git's short form for SSH gives the same page on GitHub", () => {
  // Given
  const remote = 'git@github.com:acme/webapp.git';

  // When
  const page = CommitWebAddress.pageOf(remote, HASH);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${HASH}`, onGitHub: true });
});

test("an SSH address over GitHub's port 443 gives the page on github.com, without its user or port", () => {
  // Given
  const remote = 'ssh://git@ssh.github.com:443/acme/webapp.git';

  // When
  const page = CommitWebAddress.pageOf(remote, HASH);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${HASH}`, onGitHub: true });
});

test('a token in an HTTPS address is left out of the page', () => {
  // Given
  const remote = 'https://x-access-token:secret@github.com/acme/webapp';

  // When
  const page = CommitWebAddress.pageOf(remote, HASH);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${HASH}`, onGitHub: true });
});

test("GitLab's and Bitbucket's pages take their own paths", () => {
  // Given
  const remotes = ['git@gitlab.com:acme/tools/webapp.git', 'https://bitbucket.org/acme/webapp.git'];

  // When
  const addresses = remotes.map((remote) => CommitWebAddress.pageOf(remote, HASH)?.url);

  // Then
  assert.deepEqual(addresses, [`https://gitlab.com/acme/tools/webapp/-/commit/${HASH}`, `https://bitbucket.org/acme/webapp/commits/${HASH}`]);
});

test("another site isn't GitHub, and takes GitHub's path", () => {
  // Given
  const remote = 'git@git.example.com:team/webapp.git';

  // When
  const page = CommitWebAddress.pageOf(remote, HASH);

  // Then
  assert.deepEqual(page, { url: `https://git.example.com/team/webapp/commit/${HASH}`, onGitHub: false });
});

test('a site on plain HTTP keeps its scheme and port', () => {
  // Given
  const remote = 'http://localhost:3000/acme/webapp.git';

  // When
  const page = CommitWebAddress.pageOf(remote, HASH);

  // Then
  assert.deepEqual(page, { url: `http://localhost:3000/acme/webapp/commit/${HASH}`, onGitHub: false });
});

test('a remote in a folder has no page', () => {
  // Given
  const remotes = ['/srv/git/webapp.git', 'C:\\repos\\webapp', 'C:/repos/webapp', 'file:///srv/git/webapp.git', '../webapp'];

  // When
  const pages = remotes.map((remote) => CommitWebAddress.pageOf(remote, HASH));

  // Then
  assert.deepEqual(pages, [undefined, undefined, undefined, undefined, undefined]);
});
