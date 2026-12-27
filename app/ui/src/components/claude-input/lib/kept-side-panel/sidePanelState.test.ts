// Tests for what a chat's side panel shows, and what it shows next (sidePanelState.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CommitArtifact, PreviewArtifact, ReportedArtifact } from '../../../../lib/bridge.ts';
import { SidePanelState } from './sidePanelState.ts';

// A commit Claude reported, the same commit reported again by its full hash, and another.
const FIX: CommitArtifact & ReportedArtifact = { kind: 'commit', sha: '3f2a9c1', title: 'Fix the redirect', reportedAt: 1_000 };
const FIX_AGAIN: CommitArtifact & ReportedArtifact = { kind: 'commit', sha: '3f2a9c1e5b7d', branch: 'fix-sign-in-redirect', reportedAt: 2_000 };
const TEST: CommitArtifact & ReportedArtifact = { kind: 'commit', sha: 'b71e04d', title: 'Test the redirect', reportedAt: 3_000 };

// A design review Claude previewed, and the same review, built again and reported later.
const REVIEW: PreviewArtifact & ReportedArtifact = { kind: 'preview', file: '/home/me/project/.artifacts/TabsReview.html', reportedAt: 4_000 };
const REVIEW_REBUILT: ReportedArtifact = { ...REVIEW, reportedAt: 5_000 };

// A panel beside the chat: closed, as every chat's starts, open on Artifacts, and open on
// Performance. Then one closed in a window too narrow for both, which would be open on
// Performance beside the chat.
const CLOSED = SidePanelState.ofKept(undefined);
const OPEN = SidePanelState.ofKept('open');
const ON_PERFORMANCE = SidePanelState.ofKept('open', 'performance');
const NARROW = ON_PERFORMANCE.resized(true);

// The tab a panel is open on, or 'closed'.
function inView(panel: SidePanelState) {
  return panel.isOpen() ? panel.tab() : 'closed';
}

test('the side panel starts closed, on Artifacts', () => {
  // Given
  const panel = CLOSED;

  // When
  const showing = [panel.isOpen(), panel.tab()];

  // Then
  assert.deepEqual(showing, [false, 'artifacts']);
});

test('a chat that starts over has its panel as it kept it', () => {
  // Given
  const panel = CLOSED.toggled().tabPicked('performance');

  // When
  const { sidePanel, sidePanelTab } = panel.kept();
  const again = SidePanelState.ofKept(sidePanel, sidePanelTab);

  // Then
  assert.equal(inView(again), 'performance');
});

test('one kept on Changes, of which no change is left, shows Artifacts', () => {
  // Given
  const kept = CLOSED.diffOpened().kept();

  // When
  const shown = [true, false].map((hasChange) => inView(SidePanelState.ofKept(kept.sidePanel, kept.sidePanelTab, hasChange)));

  // Then
  assert.deepEqual(shown, ['changes', 'artifacts']);
});

test('its button opens it and closes it, on the tab you last opened', () => {
  // Given
  const panel = ON_PERFORMANCE;

  // When
  const shown = [panel.toggled(), panel.toggled().toggled()].map(inView);

  // Then
  assert.deepEqual(shown, ['closed', 'performance']);
});

test('a new commit opens it on Artifacts, even once you have closed it or picked another tab', () => {
  // Given
  const panels = [CLOSED, OPEN.toggled(), OPEN, ON_PERFORMANCE];

  // When
  const shown = panels.map((panel) => inView(panel.reported([FIX], TEST, false)));

  // Then
  assert.deepEqual(shown, ['artifacts', 'artifacts', 'artifacts', 'artifacts']);
});

test('a new preview opens it, and so does one Claude reports again once it has changed it', () => {
  // Given
  const panel = CLOSED;

  // When
  const shown = [panel.reported([FIX], REVIEW, false), panel.reported([FIX, REVIEW], REVIEW_REBUILT, false)].map(inView);

  // Then
  assert.deepEqual(shown, ['artifacts', 'artifacts']);
});

test("a commit reported again, or a preview's report that comes again as the page reloads, leaves it as it is", () => {
  // Given
  const panel = CLOSED;

  // When
  const next = [panel.reported([FIX], FIX_AGAIN, false), panel.reported([FIX, REVIEW], REVIEW, false)];

  // Then
  assert.deepEqual(next, [panel, panel]);
});

test('opening the diff opens it on Changes, whatever it showed', () => {
  // Given
  const panels = [CLOSED, OPEN, ON_PERFORMANCE];

  // When
  const shown = panels.map((panel) => inView(panel.diffOpened()));

  // Then
  assert.deepEqual(shown, ['changes', 'changes', 'changes']);
});

test('closing the diff goes back to what the panel showed as you opened it', () => {
  // Given
  const panels = [CLOSED, OPEN, ON_PERFORMANCE].map((panel) => panel.diffOpened());

  // When
  const shown = panels.map((panel) => inView(panel.diffClosed()));

  // Then
  assert.deepEqual(shown, ['closed', 'artifacts', 'performance']);
});

test('closing the diff closes the panel when you came to the Changes tab yourself', () => {
  // Given
  const picked = OPEN.tabPicked('changes');
  const pickedSince = OPEN.diffOpened().tabPicked('artifacts').tabPicked('changes');

  // When
  const shown = [picked, pickedSince].map((panel) => inView(panel.diffClosed()));

  // Then
  assert.deepEqual(shown, ['closed', 'closed']);
});

test('the diff stays in view once you have answered, and closing it for the next change still goes back', () => {
  // Given
  const panel = ON_PERFORMANCE.diffOpened();

  // When
  const answered = panel.answered();

  // Then
  assert.deepEqual([inView(answered), inView(answered.diffClosed())], ['changes', 'performance']);
});

test("while a change in view waits for your answer, a new commit leaves the diff there, and says on Artifacts that it's new", () => {
  // Given
  const panel = CLOSED.diffOpened();

  // When
  const next = panel.reported([FIX], TEST, true);

  // Then
  assert.deepEqual([inView(next), next.hasNews()], ['changes', true]);
});

test('closing that diff then goes to Artifacts, which has nothing new once you have seen it', () => {
  // Given
  const panel = CLOSED.diffOpened().reported([FIX], TEST, true);

  // When
  const next = panel.diffClosed();

  // Then
  assert.deepEqual([inView(next), next.hasNews(), next.tabPicked('changes').hasNews()], ['artifacts', false, false]);
});

test('once a change in view has your answer, a new commit opens Artifacts in its place', () => {
  // Given
  const panel = CLOSED.diffOpened().answered();

  // When
  const next = panel.reported([FIX], TEST, false);

  // Then
  assert.deepEqual([inView(next), next.hasNews()], ['artifacts', false]);
});

test('what is open in Artifacts goes on under a diff that closing goes back from to it, and under no other', () => {
  // Given
  const panels = [OPEN.diffOpened(), CLOSED.diffOpened(), ON_PERFORMANCE.diffOpened(), OPEN.tabPicked('changes'), OPEN];

  // When
  const goesOn = panels.map((panel) => panel.returnsToArtifacts());

  // Then
  assert.deepEqual(goesOn, [true, false, false, false, false]);
});

test('in a window that has become too narrow for both, the panel is closed until you open it', () => {
  // Given
  const panel = NARROW;

  // When
  const opened = panel.toggled();

  // Then
  assert.deepEqual([inView(panel), inView(opened), opened.covers()], ['closed', 'performance', true]);
});

test('once there is room again, it shows what it showed beside the chat, whatever covered the chat', () => {
  // Given
  const panel = NARROW.diffOpened();

  // When
  const next = panel.resized(false);

  // Then
  assert.deepEqual([inView(panel), inView(next), next.covers()], ['changes', 'performance', false]);
});

test('a tab you pick while it covers the chat is the one it shows beside the chat too', () => {
  // Given
  const panel = NARROW.toggled();

  // When
  const next = panel.tabPicked('artifacts');

  // Then
  assert.deepEqual([inView(next), inView(next.resized(false))], ['artifacts', 'artifacts']);
});

test('over the chat, your answer gives the chat back, and so does closing the diff', () => {
  // Given
  const panel = NARROW.diffOpened();

  // When
  const shown = [panel.answered(), panel.diffClosed(), panel.toggled()].map(inView);

  // Then
  assert.deepEqual(shown, ['closed', 'closed', 'closed']);
});

test('opened again there, the panel is on the change you answered, or once you closed the diff, on what it showed before', () => {
  // Given
  const panel = NARROW.diffOpened();

  // When
  const shown = [panel.answered(), panel.diffClosed()].map((each) => inView(each.toggled()));

  // Then
  assert.deepEqual(shown, ['changes', 'performance']);
});

test('a new commit never covers the chat, but is what the panel shows once you open it', () => {
  // Given
  const panel = NARROW;

  // When
  const next = panel.reported([FIX], TEST, false);

  // Then
  assert.deepEqual([inView(next), inView(next.toggled())], ['closed', 'artifacts']);
});

test('over the chat, a new commit leaves a diff that waits for your answer, and takes the place of any other tab', () => {
  // Given
  const panels = [NARROW.diffOpened().reported([FIX], TEST, true), NARROW.diffOpened().reported([FIX], TEST, false), NARROW.toggled().reported([FIX], TEST, false)];

  // When
  const shown = panels.map((panel) => [inView(panel), panel.hasNews()]);

  // Then
  assert.deepEqual(shown, [
    ['changes', true],
    ['artifacts', false],
    ['artifacts', false],
  ]);
});
