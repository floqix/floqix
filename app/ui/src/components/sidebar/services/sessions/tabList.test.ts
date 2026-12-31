// Tests for the tabs (tabList.ts), as their project's folder changes: one whose conversation
// has begun keeps working in the folder it had, while that's there, and one you haven't used
// yet works in the new one; and as their sessions wait their turn to run. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from '../../../../lib/bridge.ts';
import { TabList } from './tabList.ts';

test('a tab with a conversation keeps the folder the project had', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7 }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, () => true, '/home/claude/old');

  // Then
  assert.deepEqual(kept, [{ id: 1, title: 'Session 1', projectId: 7, projectFolder: '/home/claude/old' }]);
});

test("a tab without a conversation works in the project's new folder", () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7 }];

  // When
  const [kept] = TabList.withProjectFolderKept(tabs, 7, () => false, '/home/claude/old');

  // Then
  assert.equal(kept.projectFolder, undefined);
});

test("a tab with a conversation works in the project's new folder when the one it had isn't there any more", () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7 }];

  // When
  const [kept] = TabList.withProjectFolderKept(tabs, 7, () => true);

  // Then
  assert.equal(kept.projectFolder, undefined);
});

test("a tab in another project keeps working in that project's folder", () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 8 }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, () => true, '/home/claude/old');

  // Then
  assert.deepEqual(kept, tabs);
});

test('a fork with a worktree of its own keeps working in its worktree', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Fork of Session 1', projectId: 7, folder: '/tmp/worktree' }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, () => true, '/home/claude/old');

  // Then
  assert.deepEqual(kept, tabs);
});

test('a tab that kept a folder from an earlier change keeps that one', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7, projectFolder: '/home/claude/first' }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, () => true, '/home/claude/second');

  // Then
  assert.deepEqual(kept, tabs);
});

test('a session that waits its turn with a message no longer works', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7, working: true }];

  // When
  const waiting = TabList.withWaits(tabs, [{ tabId: 1, since: 100, answered: false }]);

  // Then
  assert.deepEqual(waiting, [{ id: 1, title: 'Session 1', projectId: 7, working: false, waiting: { since: 100, answered: false } }]);
});

test("a session that waits its turn with your answer is still in the middle of Claude's turn", () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7, working: true }];

  // When
  const waiting = TabList.withWaits(tabs, [{ tabId: 1, since: 100, answered: true }]);

  // Then
  assert.deepEqual(waiting, [{ id: 1, title: 'Session 1', projectId: 7, working: true, waiting: { since: 100, answered: true } }]);
});

test('a session no longer waits once its turn has come', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7, waiting: { since: 100, answered: false } }];

  // When
  const [tab] = TabList.withWaits(tabs, []);

  // Then
  assert.equal(tab.waiting, undefined);
});

test('while the same sessions wait, the tabs stay the same list', () => {
  // Given
  const tabs: Tab[] = [
    { id: 1, title: 'Session 1', projectId: 7, working: true },
    { id: 2, title: 'Session 2', projectId: 7, waiting: { since: 100, answered: false } },
  ];

  // When
  const waiting = TabList.withWaits(tabs, [{ tabId: 2, since: 100, answered: false }]);

  // Then
  assert.equal(waiting, tabs);
});
