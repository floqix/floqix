// Tests for how a chat's side panel opens and closes (sidePanelOpening.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ReportedArtifact } from '../../../../lib/bridge.ts';
import { SidePanelOpening } from './sidePanelOpening.ts';

// A commit Claude reported, the same commit reported again by its full hash, and another.
const FIX: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect', reportedAt: 1_000 };
const FIX_AGAIN: ReportedArtifact = { kind: 'commit', sha: '3f2a9c1e5b7d', branch: 'fix-sign-in-redirect', reportedAt: 2_000 };
const TEST: ReportedArtifact = { kind: 'commit', sha: 'b71e04d', title: 'Test the redirect', reportedAt: 3_000 };

// A design review Claude previewed, and the same review, built again and reported later.
const REVIEW: ReportedArtifact = { kind: 'preview', file: '/home/me/project/.artifacts/TabsReview.html', reportedAt: 4_000 };
const REVIEW_REBUILT: ReportedArtifact = { ...REVIEW, reportedAt: 5_000 };

// Every state a chat's side panel can be in: open, closed by you, and not yet opened.
const PANELS = ['open', 'closed', undefined] as const;

test('a new commit opens the side panel', () => {
  // Given
  const artifacts = [FIX];

  // When
  const opens = SidePanelOpening.opensFor(artifacts, TEST);

  // Then
  assert.equal(opens, true);
});

test('a new preview opens the side panel', () => {
  // Given
  const artifacts = [FIX];

  // When
  const opens = SidePanelOpening.opensFor(artifacts, REVIEW);

  // Then
  assert.equal(opens, true);
});

test('a preview Claude reports again once it has changed it opens the side panel', () => {
  // Given
  const artifacts = [FIX, REVIEW];

  // When
  const opens = SidePanelOpening.opensFor(artifacts, REVIEW_REBUILT);

  // Then
  assert.equal(opens, true);
});

test("a preview's report that comes again as the page reloads doesn't open the side panel", () => {
  // Given
  const artifacts = [FIX, REVIEW];

  // When
  const opens = SidePanelOpening.opensFor(artifacts, REVIEW);

  // Then
  assert.equal(opens, false);
});

test("a commit reported again doesn't open the side panel", () => {
  // Given
  const artifacts = [FIX];

  // When
  const opens = SidePanelOpening.opensFor(artifacts, FIX_AGAIN);

  // Then
  assert.equal(opens, false);
});

test('opening and closing the side panel closes an open one as you closed it, and opens one closed or not yet opened', () => {
  // Given
  const panels = PANELS;

  // When
  const toggled = panels.map((panel) => SidePanelOpening.toggled(panel));

  // Then
  assert.deepEqual(toggled, ['closed', 'open', 'open']);
});

test('the side panel shows open only while it is open', () => {
  // Given
  const panels = PANELS;

  // When
  const shown = panels.map((panel) => SidePanelOpening.isOpen(panel));

  // Then
  assert.deepEqual(shown, [true, false, false]);
});
