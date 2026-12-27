// Tests for the tabs of a project whose folder changes (tabList.ts): one whose conversation
// has begun keeps working in the folder it had, while that's there, and one you haven't used
// yet works in the new one. npm test runs them.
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
