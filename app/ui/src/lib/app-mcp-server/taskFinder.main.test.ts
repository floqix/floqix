// Tests for finding the task that Claude calls a tool for, any one by its ID, or the one
// its session works on (taskFinder.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { SessionTask } from './sessionTask.main.ts';
import { TaskFinder } from './taskFinder.main.ts';

// The finder in a session that works on T-12, or on no task, among the tasks in sessions.
function finderOnTask(sessions: MockSavedTabs) {
  return new TaskFinder(sessions.savedTasks(), SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks()));
}
function finderOnNoTask(sessions: MockSavedTabs) {
  return new TaskFinder(sessions.savedTasks());
}

test('without an ID, it finds the task the session works on', () => {
  // Given
  const finder = finderOnTask(new MockSavedTabs());
  const inputs = [{}, { id: '' }, { id: null }, undefined];

  // When
  const found = inputs.map((input) => finder.find(input)?.name);

  // Then
  assert.deepEqual(
    found,
    inputs.map(() => 'Water the tomatoes'),
  );
});

test('it finds a task by its ID in a session that works on none', () => {
  // Given
  const finder = finderOnNoTask(new MockSavedTabs());

  // When
  const found = finder.find({ id: 'T-12' });

  // Then
  assert.equal(found?.name, 'Water the tomatoes');
});

test('it finds another task by its ID in a session that works on one', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds' });
  const finder = finderOnTask(sessions);

  // When
  const found = finder.find({ id: 'T-13' });

  // Then
  assert.equal(found?.name, 'Mulch the beds');
});

test('an ID that no task has finds none, even in a session that works on a task', () => {
  // Given
  const finder = finderOnTask(new MockSavedTabs());

  // When
  const found = ['T-99', 12].map((id) => finder.find({ id }));

  // Then
  assert.deepEqual(found, [undefined, undefined]);
});

test('for an ID that no task has, Claude is told how to find one', () => {
  // Given
  const finder = finderOnTask(new MockSavedTabs());

  // When
  const texts = ['T-99', 12].map((id) => finder.notFound({ id }));

  // Then
  assert.deepEqual(texts, ['No task has the ID T-99. list_tasks lists them all.', 'No task has the ID 12. list_tasks lists them all.']);
});

test('in a session that works on no task, Claude is told to say which one it means', () => {
  // Given
  const finder = finderOnNoTask(new MockSavedTabs());

  // When
  const text = finder.find({}) ?? finder.notFound({});

  // Then
  assert.equal(text, 'This session works on no task, so give the ID of the one you mean, such as T-12. list_tasks lists them all.');
});

test('in a session that no longer works on its task, Claude is told so', () => {
  // Given
  const sessions = new MockSavedTabs();
  const finder = finderOnTask(sessions);
  sessions.saved = { ...sessions.saved, tasks: [] };

  // When
  const text = finder.find({}) ?? finder.notFound({});

  // Then
  assert.equal(text, SessionTask.GONE);
});
