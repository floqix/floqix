// Tests for how a chat's side panel opens and closes (sidePanelOpening.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Artifact } from '../../../../lib/bridge.ts';
import { SidePanelOpening } from './sidePanelOpening.ts';

// A commit Claude reported, the same commit reported again by its full hash, and another.
const FIX: Artifact = { kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect' };
const FIX_AGAIN: Artifact = { kind: 'commit', sha: '3f2a9c1e5b7d', branch: 'fix-sign-in-redirect' };
const TEST: Artifact = { kind: 'commit', sha: 'b71e04d', title: 'Test the redirect' };

// Every state a chat's side panel can be in: open, closed by you, and not yet opened.
const PANELS = ['open', 'closed', undefined] as const;

test("a new commit opens a side panel that hasn't opened yet", () => {
  // Given
  // A chat in which Claude has made nothing yet.
  const artifacts: Artifact[] = [];

  // When
  const panel = SidePanelOpening.withReport(undefined, artifacts, FIX);

  // Then
  assert.equal(panel, 'open');
});

test('a new commit leaves a side panel you closed closed', () => {
  // Given
  const artifacts = [FIX];

  // When
  const panel = SidePanelOpening.withReport('closed', artifacts, TEST);

  // Then
  assert.equal(panel, 'closed');
});

test("a commit reported again doesn't open the side panel", () => {
  // Given
  const artifacts = [FIX];

  // When
  const panel = SidePanelOpening.withReport(undefined, artifacts, FIX_AGAIN);

  // Then
  assert.equal(panel, undefined);
});

test('an open side panel stays open as a new commit arrives', () => {
  // Given
  const artifacts = [FIX];

  // When
  const panel = SidePanelOpening.withReport('open', artifacts, TEST);

  // Then
  assert.equal(panel, 'open');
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
