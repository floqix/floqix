// Tests for how a chat keeps what Claude made and reported (chatArtifacts.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReportedArtifact } from '../../../lib/bridge.ts';
import { ChatArtifacts } from './chatArtifacts.ts';

// A commit Claude reported, and the pull request it opened after it, at its URL.
const PULL_REQUEST_URL = 'https://github.com/owner/repo/pull/128';
const FIX: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect', reportedAt: 1_000 };
const PULL_REQUEST: ReportedArtifact = { kind: 'pull_request', url: PULL_REQUEST_URL, number: 128, reportedAt: 2_000 };

// A page Claude wrote for you to look at, in its file, which it previewed after both.
const PAGE = '/home/me/project/mockups/pricing.html';
const PREVIEW: ReportedArtifact = { kind: 'preview', file: PAGE, title: 'Pricing page', reportedAt: 3_000 };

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

test('a commit reported by its abbreviated hash and then by its full one is one commit, with the full hash', () => {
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

test("a pull request reported again by its URL takes the first's place", () => {
  // Given
  const draft: ReportedArtifact = { kind: 'pull_request', url: PULL_REQUEST_URL, draft: true, reportedAt: 6_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX, PULL_REQUEST], draft);

  // Then
  assert.deepEqual(artifacts, [FIX, { ...PULL_REQUEST, draft: true }]);
});

test("a preview reported again by its file takes the first's place, with what it adds, when it was first reported and when it was edited", () => {
  // Given
  const changed: ReportedArtifact = { kind: 'preview', file: PAGE, title: 'Pricing page, three layouts', reportedAt: 8_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX, PREVIEW, PULL_REQUEST], changed);

  // Then
  assert.deepEqual(artifacts, [FIX, { ...changed, reportedAt: 3_000, editedAt: 8_000 }, PULL_REQUEST]);
});

test("a preview's reports that come again, as when the page reloads, leave when it was made and edited as they were", () => {
  // Given
  const changed: ReportedArtifact = { ...PREVIEW, reportedAt: 8_000 };
  const kept = [PREVIEW, changed].reduce(ChatArtifacts.withReport, []);

  // When
  const artifacts = [PREVIEW, changed].reduce(ChatArtifacts.withReport, kept);

  // Then
  assert.deepEqual(artifacts, [{ ...PREVIEW, editedAt: 8_000 }]);
});

test('a preview whose one report comes again has not been edited', () => {
  // Given
  const kept = [PREVIEW];

  // When
  const artifacts = ChatArtifacts.withReport(kept, PREVIEW);

  // Then
  assert.deepEqual(artifacts, [PREVIEW]);
});

test('a preview of another file is another preview, at the end', () => {
  // Given
  const other: ReportedArtifact = { kind: 'preview', file: '/home/me/project/mockups/checkout.html', reportedAt: 8_000 };

  // When
  const artifacts = ChatArtifacts.withReport([FIX, PREVIEW], other);

  // Then
  assert.deepEqual(artifacts, [FIX, PREVIEW, other]);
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

test('a chat has the previews reported in it by their files, and not others', () => {
  // Given
  const reports: ReportedArtifact[] = [
    { ...PREVIEW, title: 'Pricing page, three layouts', reportedAt: 8_000 },
    { kind: 'preview', file: '/home/me/project/mockups/checkout.html', reportedAt: 9_000 },
  ];

  // When
  const held = reports.map((report) => ChatArtifacts.has([FIX, PREVIEW], report));

  // Then
  assert.deepEqual(held, [true, false]);
});

test('every report of an artifact has the same key, a commit by its abbreviated hash, a pull request by its URL and a preview by its file', () => {
  // Given
  const reports: ReportedArtifact[] = [
    FIX,
    { ...FIX, sha: '3f2a9c1e5b7d', reportedAt: 9_000 },
    PULL_REQUEST,
    { ...PULL_REQUEST, title: 'Fix it' },
    PREVIEW,
    { ...PREVIEW, title: 'Pricing page, three layouts', reportedAt: 9_000 },
  ];

  // When
  const keys = reports.map((report) => ChatArtifacts.keyOf(report));

  // Then
  assert.deepEqual(keys, [
    'commit  3f2a9c1',
    'commit  3f2a9c1',
    `pull_request ${PULL_REQUEST_URL}`,
    `pull_request ${PULL_REQUEST_URL}`,
    `preview ${PAGE}`,
    `preview ${PAGE}`,
  ]);
});
