// Tests for the task a session works on, as its Claude reads it and sets its status
// (sessionTask.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from './mockSavedTabs.main.ts';

test('a session started on a task works on that task', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  const task = sessions.taskOf(MockSavedTabs.ON_TASK);

  // Then
  assert.deepEqual(task?.now(), sessions.saved.tasks?.[0]);
});

test('a session not started on a task works on none', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  const task = sessions.taskOf(MockSavedTabs.ON_NO_TASK);

  // Then
  assert.equal(task, undefined);
});

test('a session whose task is deleted works on none any more', () => {
  // Given
  const sessions = new MockSavedTabs();
  const task = sessions.sessionTask();

  // When
  sessions.saved = { ...sessions.saved, tasks: [] };

  // Then
  assert.equal(task.now(), undefined);
});

test('a session whose task another session has picked up works on none any more', () => {
  // Given
  const sessions = new MockSavedTabs();
  const task = sessions.sessionTask();

  // When
  const tabs = sessions.saved.tabs?.map((tab) => ({ ...tab, taskId: tab.id === MockSavedTabs.ON_NO_TASK ? 12 : undefined }));
  sessions.saved = { ...sessions.saved, tabs };

  // Then
  assert.equal(task.now(), undefined);
});

test('the task is as it was last changed, as you may change it while Claude works', () => {
  // Given
  const sessions = new MockSavedTabs();
  const task = sessions.sessionTask();

  // When
  sessions.saved = new MockSavedTabs({ name: 'Water the peppers' }).saved;

  // Then
  assert.equal(task.now()?.name, 'Water the peppers');
});

test("setting the task's status saves it", () => {
  // Given
  const sessions = new MockSavedTabs({ status: 'doing' });

  // When
  sessions.sessionTask().setStatus('review');

  // Then
  assert.deepEqual(sessions.statuses(), ['review']);
});

test('setting the status the task has already saves nothing', () => {
  // Given
  const sessions = new MockSavedTabs({ status: 'doing' });
  const before = sessions.saved;

  // When
  sessions.sessionTask().setStatus('doing');

  // Then
  assert.equal(sessions.saved, before);
});
