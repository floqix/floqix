// Tests for how a chat keeps what Claude made and reported (chatArtifacts.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReportedArtifact } from '../../../lib/bridge.ts';
import { ChatArtifacts } from './chatArtifacts.ts';

// A commit Claude reported, and the pull request it opened after it, at its address.
const ADDRESS = 'https://github.com/owner/repo/pull/128';
const FIX: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect', reportedAt: 1_000 };
const PULL_REQUEST: ReportedArtifact = { kind: 'pull_request', url: ADDRESS, number: 128, reportedAt: 2_000 };

test('a commit reported for the first time goes at the end', () => {
  // Given
  const second: ReportedArtifact = { kind: 'commit', sha: 'b71e04d', reportedAt: 3_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX, PULL_REQUEST], second);

  // Then
  assert.deepEqual(artifacts, [FIX, PULL_REQUEST, second]);
});

test("a second report of a commit takes the first's place, with what it adds, keeping when it was first reported", () => {
  // Given
  const again: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', branch: 'fix-sign-in-redirect', reportedAt: 5_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX, PULL_REQUEST], again);

  // Then
  const expected = [{ kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect', branch: 'fix-sign-in-redirect', reportedAt: 1_000 }, PULL_REQUEST];
  assert.deepEqual(artifacts, expected);
});

test('a commit reported by its hash cut short and then in full is one commit, with the full hash', () => {
  // Given
  const full: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1e5b7d4a6f8c0e2b4d6f8a0c2e4b6d8f0a', reportedAt: 5_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX], full);

  // Then
  assert.deepEqual(artifacts, [{ ...FIX, sha: full.sha }]);
});

test('the same hash in another repository is another commit', () => {
  // Given
  const elsewhere: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', folder: '/workspace/other', reportedAt: 5_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX], elsewhere);

  // Then
  assert.deepEqual(artifacts, [FIX, elsewhere]);
});

test("a pull request reported again by its address takes the first's place", () => {
  // Given
  const draft: ReportedArtifact = { kind: 'pull_request', url: ADDRESS, draft: true, reportedAt: 6_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX, PULL_REQUEST], draft);

  // Then
  assert.deepEqual(artifacts, [FIX, { ...PULL_REQUEST, draft: true }]);
});

test('a chat has the commits and pull requests reported in it, however they are reported again, and not others', () => {
  // Given
  const reports: ReportedArtifact[] = [
    { kind: 'commit', sha: '3f2a9c1e5b7d', reportedAt: 5_000 },
    { ...PULL_REQUEST, draft: true },
    { kind: 'commit', sha: 'b71e04d', reportedAt: 6_000 },
    { kind: 'pull_request', url: 'https://github.com/owner/repo/pull/129', reportedAt: 7_000 },
  ];

  // When
  const held = reports.map((report) => ChatArtifacts.has([FIX, PULL_REQUEST], report));

  // Then
  assert.deepEqual(held, [true, true, false, false]);
});

test('every report of an artifact has the same key, a commit by its hash cut short and a pull request by its address', () => {
  // Given
  const reports: ReportedArtifact[] = [FIX, { ...FIX, sha: '3f2a9c1e5b7d', reportedAt: 9_000 }, PULL_REQUEST, { ...PULL_REQUEST, title: 'Fix it' }];

  // When
  const keys = reports.map((report) => ChatArtifacts.keyOf(report));

  // Then
  assert.deepEqual(keys, ['commit  3f2a9c1', 'commit  3f2a9c1', `pull_request ${ADDRESS}`, `pull_request ${ADDRESS}`]);
});
