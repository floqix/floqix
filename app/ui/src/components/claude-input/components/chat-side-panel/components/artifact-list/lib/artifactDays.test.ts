// Tests for the days the side panel lists a chat's artifacts by (artifactDays.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CommitArtifact, PreviewArtifact, PullRequestArtifact, ReportedArtifact } from '../../../../../../../lib/bridge.ts';
import { ArtifactDays } from './artifactDays.ts';

// The time at hour on a day of December 2026.
function at(day: number, hour: number) {
  return new Date(2026, 11, day, hour).getTime();
}

const PREVIEW: PreviewArtifact & ReportedArtifact = { kind: 'preview', file: '/shop/artifacts/pricing.html', reportedAt: at(21, 10), editedAt: at(24, 15) };
const COMMIT: CommitArtifact & ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', reportedAt: at(24, 0) };
const PULL_REQUEST: PullRequestArtifact & ReportedArtifact = { kind: 'pull_request', url: 'https://github.com/owner/repo/pull/128', reportedAt: at(24, 13) };

test('artifacts of every kind are listed together by the day each was made, the newest first, whenever one was edited', () => {
  // Given
  const artifacts = [PREVIEW, PULL_REQUEST, COMMIT];

  // When
  const days = ArtifactDays.of(artifacts);

  // Then
  assert.deepEqual(days, [
    { start: at(24, 0), artifacts: [PULL_REQUEST, COMMIT] },
    { start: at(21, 0), artifacts: [PREVIEW] },
  ]);
});

test('of two artifacts made at the same moment, the one reported later comes first', () => {
  // Given
  const second: CommitArtifact & ReportedArtifact = { kind: 'commit', sha: 'b71e04d', reportedAt: COMMIT.reportedAt };

  // When
  const artifacts = ArtifactDays.newestFirst([COMMIT, second]);

  // Then
  assert.deepEqual(artifacts, [second, COMMIT]);
});
