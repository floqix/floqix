// Tests for the tabs of a project whose folder changes (tabList.ts): each keeps working in the
// folder it had, as its conversation is there. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from '../../../../lib/bridge.ts';
import { TabList } from './tabList.ts';

test('a tab in the project keeps the folder the project had', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7 }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, '/home/claude/old');

  // Then
  assert.deepEqual(kept, [{ id: 1, title: 'Session 1', projectId: 7, projectFolder: '/home/claude/old' }]);
});

test("a tab in another project keeps working in that project's folder", () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 8 }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, '/home/claude/old');

  // Then
  assert.deepEqual(kept, tabs);
});

test('a fork with a worktree of its own keeps working in its worktree', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Fork of Session 1', projectId: 7, folder: '/tmp/worktree' }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, '/home/claude/old');

  // Then
  assert.deepEqual(kept, tabs);
});

test('a tab that kept a folder from an earlier change keeps that one', () => {
  // Given
  const tabs: Tab[] = [{ id: 1, title: 'Session 1', projectId: 7, projectFolder: '/home/claude/first' }];

  // When
  const kept = TabList.withProjectFolderKept(tabs, 7, '/home/claude/second');

  // Then
  assert.deepEqual(kept, tabs);
});
