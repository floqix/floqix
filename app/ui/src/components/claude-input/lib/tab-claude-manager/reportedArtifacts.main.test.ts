// Tests for what the main process keeps of what Claude reported it made in each tab's
// chat (reportedArtifacts.main.ts). npm test runs them. What's kept lasts for the app's
// run, so each test has tabs of its own.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CommitArtifact, PullRequestArtifact } from '../../../../lib/bridge.ts';
import { ReportedArtifacts } from './reportedArtifacts.main.ts';

// A commit Claude made, and the pull request it opened from the commit's branch.
const COMMIT: CommitArtifact = { kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect', branch: 'fix-sign-in-redirect' };
const PULL_REQUEST: PullRequestArtifact = {
  kind: 'pull_request',
  url: 'https://github.com/owner/repo/pull/128',
  number: 128,
  title: 'Fix the redirect',
  branch: 'fix-sign-in-redirect',
  base: 'main',
};

test('a report is kept as Claude made it', () => {
  // Given
  const artifact = COMMIT;

  // When
  const reported = ReportedArtifacts.keep(1, artifact);

  // Then
  assert.deepEqual(reported, { ...artifact, reportedAt: reported.reportedAt });
});

test('a report is kept with when it came', () => {
  // Given
  const before = Date.now();

  // When
  const { reportedAt } = ReportedArtifacts.keep(2, COMMIT);

  // Then
  assert.ok(reportedAt >= before && reportedAt <= Date.now());
});

test("a tab's reports are given back the first first", () => {
  // Given
  const reported = [ReportedArtifacts.keep(3, COMMIT), ReportedArtifacts.keep(3, PULL_REQUEST)];

  // When
  const kept = ReportedArtifacts.of(3);

  // Then
  assert.deepEqual(kept, reported);
});

test('a second report of the same commit is kept beside the first, for the chat to take in each in turn', () => {
  // Given
  const reported = [ReportedArtifacts.keep(4, COMMIT), ReportedArtifacts.keep(4, { ...COMMIT, title: 'Fix the sign-in redirect' })];

  // When
  const kept = ReportedArtifacts.of(4);

  // Then
  assert.deepEqual(kept, reported);
});

test("each tab's chat keeps its own reports", () => {
  // Given
  ReportedArtifacts.keep(5, COMMIT);
  const elsewhere = ReportedArtifacts.keep(6, PULL_REQUEST);

  // When
  const kept = ReportedArtifacts.of(6);

  // Then
  assert.deepEqual(kept, [elsewhere]);
});

test("a deleted tab's reports are forgotten", () => {
  // Given
  ReportedArtifacts.keep(7, COMMIT);

  // When
  ReportedArtifacts.forget(7);

  // Then
  assert.deepEqual(ReportedArtifacts.of(7), []);
});
