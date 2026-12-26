// Tests of what becomes of a change that Claude's tools make in the saved sessions while the
// page saves them (pendingChanges.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SavedTabs, Task } from '../../lib/bridge.ts';
import { MockSavedTabs } from '../../lib/mockSavedTabs.main.ts';
import { PendingChanges } from './pendingChanges.main.ts';

// The sessions as the page saves them with the only task at status, that task's status in
// what's saved, and Claude's change of it to status.
const { saved } = new MockSavedTabs();
const at = (status: Task['status']) => toStatus(status)(saved);
const statusIn = ({ tasks }: SavedTabs) => tasks?.[0]?.status;
const toStatus = (status: Task['status']) => (before: SavedTabs) => ({ ...before, tasks: before.tasks?.map((task) => ({ ...task, status })) });

test('a change is made again in what the page saves before it has taken the change in', () => {
  // Given
  const changes = new PendingChanges();
  const first = changes.add(toStatus('blocked'));
  changes.add(toStatus('review'));

  // When
  // The page has the first change, but has yet to hear of the second.
  const kept = changes.madeIn(at('blocked'), first);

  // Then
  assert.equal(statusIn(kept), 'review');
});

test('what the page saves once it has taken a change in stays as it saved it', () => {
  // Given
  const changes = new PendingChanges();
  const last = changes.add(toStatus('review'));

  // When
  // You've set the status yourself since.
  const kept = changes.madeIn(at('done'), last);

  // Then
  assert.equal(statusIn(kept), 'done');
});

test('a change the page opened with is made no more', () => {
  // Given
  // The page opens with the saved sessions, which have the change.
  const changes = new PendingChanges();
  changes.add(toStatus('review'));
  changes.clear();

  // When
  const kept = changes.madeIn(at('done'), 0);

  // Then
  assert.equal(statusIn(kept), 'done');
});
