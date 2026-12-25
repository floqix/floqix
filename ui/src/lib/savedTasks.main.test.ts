// Tests for the tasks on the Tasks page, as any session's Claude reads them and sets
// their statuses (savedTasks.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from './mockSavedTabs.main.ts';
import { SavedTasks } from './savedTasks.main.ts';

test('the tasks are in the order you keep them, whichever sessions work on them', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 4, name: 'Mulch the beds' });

  // When
  const tasks = sessions.savedTasks().all();

  // Then
  assert.deepEqual(tasks.map((task) => task.id), [12, 4]);
});

test('a task saved before tasks had a status and a priority has neither', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds' });

  // When
  const task = sessions.savedTasks().all()[1];

  // Then
  assert.deepEqual(task, { id: 13, name: 'Mulch the beds', description: '', projectId: null, status: 'none', priority: 'none', createdAt: 0 });
});

test('a task is found by the ID the app shows, in capitals or not', () => {
  // Given
  const tasks = new MockSavedTabs().savedTasks();

  // When
  const found = ['T-12', 't-12', ' T-12 '].map((displayId) => tasks.withDisplayId(displayId)?.id);

  // Then
  assert.deepEqual(found, [12, 12, 12]);
});

test("an ID that no task has, or that isn't written as the app shows it, finds none", () => {
  // Given
  const tasks = new MockSavedTabs().savedTasks();

  // When
  const found = ['T-1', 'T-120', '12', ''].map((displayId) => tasks.withDisplayId(displayId));

  // Then
  assert.deepEqual(found, [undefined, undefined, undefined, undefined]);
});

test('the tasks are as they were last changed, as you may change them while Claude works', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tasks = sessions.savedTasks();

  // When
  sessions.saved = new MockSavedTabs({ name: 'Water the peppers' }).saved;

  // Then
  assert.equal(tasks.withDisplayId('T-12')?.name, 'Water the peppers');
});

test('a session has the tasks only once you have written one down', () => {
  // Given
  const { saved } = new MockSavedTabs();
  const savedTabs = [undefined, { ...saved, tasks: undefined }, { ...saved, tasks: [] }, saved];

  // When
  const has = savedTabs.map((each) => SavedTasks.of(() => each, () => {}) !== undefined);

  // Then
  assert.deepEqual(has, [false, false, false, true]);
});

test("setting a task's status saves it, and leaves the others as they are", () => {
  // Given
  const sessions = new MockSavedTabs({ status: 'doing' });
  sessions.addTask({ id: 13, name: 'Mulch the beds', status: 'blocked' });
  const tasks = sessions.savedTasks();
  const [task] = tasks.all();

  // When
  tasks.setStatus(task, 'review');

  // Then
  assert.deepEqual(sessions.statuses(), ['review', 'blocked']);
});

test('setting the status a task has already saves nothing', () => {
  // Given
  const sessions = new MockSavedTabs({ status: 'doing' });
  const before = sessions.saved;
  const tasks = sessions.savedTasks();
  const [task] = tasks.all();

  // When
  tasks.setStatus(task, 'doing');

  // Then
  assert.equal(sessions.saved, before);
});
