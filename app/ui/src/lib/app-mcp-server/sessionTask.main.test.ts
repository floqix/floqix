// Tests for the task a session works on (sessionTask.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { SessionTask } from './sessionTask.main.ts';

test('a session started on a task works on that task', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  const task = SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks());

  // Then
  assert.deepEqual(task?.now(), sessions.saved.tasks?.[0]);
});

test('a session not started on a task works on none', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  const task = SessionTask.of(MockSavedTabs.ON_NO_TASK, sessions.savedTasks());

  // Then
  assert.equal(task, undefined);
});

test('a session whose task is deleted works on none any more', () => {
  // Given
  const sessions = new MockSavedTabs();
  const task = SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks());

  // When
  sessions.saved = { ...sessions.saved, tasks: [] };

  // Then
  assert.equal(task?.now(), undefined);
});

test('a session whose task another session has picked up works on none any more', () => {
  // Given
  const sessions = new MockSavedTabs();
  const task = SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks());

  // When
  const tabs = sessions.saved.tabs?.map((tab) => ({ ...tab, taskId: tab.id === MockSavedTabs.ON_NO_TASK ? 12 : undefined }));
  sessions.saved = { ...sessions.saved, tabs };

  // Then
  assert.equal(task?.now(), undefined);
});

test('the task is as it was last changed, as you may change it while Claude works', () => {
  // Given
  const sessions = new MockSavedTabs();
  const task = SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks());

  // When
  sessions.saved = new MockSavedTabs({ name: 'Water the peppers' }).saved;

  // Then
  assert.equal(task?.now()?.name, 'Water the peppers');
});
