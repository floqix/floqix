// Tests for the tasks that a change has Claude start on (tasksToStart.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../../../../lib/bridge.ts';
import { TaskStatuses } from '../../../../lib/task-status/taskStatuses.ts';
import { TasksToStart } from './tasksToStart.ts';

// A task at each status, in the order the status menu has them, all in one project.
const TASKS = TaskStatuses.ALL.map(({ text }, index): Task => ({ id: index + 1, name: text, description: '', projectId: 1, status: text, priority: 'none', createdAt: 0 }));

// The same tasks, each with its session deleted.
const WITHOUT_SESSIONS = TASKS.map((task): Task => ({ ...task, sessionDeleted: true }));

// The statuses that the tasks Claude starts on had before changes, made to every one of
// before alike.
function startedFrom(changes: Partial<Task>, before = TASKS) {
  const after = before.map((task): Task => ({ ...task, ...changes }));
  return TasksToStart.of(before, after, before.map((task) => task.id), changes).map((task) => task.name);
}

test('setting tasks to To do has Claude start on each, but for the one that was there already', () => {
  // Given
  const changes: Partial<Task> = { status: 'todo' };

  // When
  const started = startedFrom(changes);

  // Then
  assert.deepEqual(started, ['none', 'doing', 'blocked', 'input', 'review', 'done']);
});

test('putting tasks in another project has Claude start on the one at To do there, and on no other', () => {
  // Given
  const changes: Partial<Task> = { projectId: 2 };

  // When
  const started = startedFrom(changes);

  // Then
  assert.deepEqual(started, ['todo']);
});

test('a change to anything else about tasks has Claude start on none', () => {
  // Given
  const changes: Partial<Task> = { name: 'Water the beds', description: 'By the shed.', priority: 'high' };

  // When
  const started = startedFrom(changes);

  // Then
  assert.deepEqual(started, []);
});

test('setting tasks to another status has Claude start on none', () => {
  // Given
  const changes: Partial<Task> = { status: 'done' };

  // When
  const started = startedFrom(changes);

  // Then
  assert.deepEqual(started, []);
});

test('picking To do again has Claude start on a task there whose session was deleted', () => {
  // Given
  const changes: Partial<Task> = { status: 'todo' };

  // When
  const started = startedFrom(changes, WITHOUT_SESSIONS);

  // Then
  assert.deepEqual(started, ['none', 'todo', 'doing', 'blocked', 'input', 'review', 'done']);
});

test('picking To do for one task leaves another there whose session was deleted', () => {
  // Given
  const [, toDo] = WITHOUT_SESSIONS;
  const before = [toDo, { ...toDo, id: 20 }];

  // When
  const started = TasksToStart.of(before, before, [20], { status: 'todo' });

  // Then
  assert.deepEqual(started.map((task) => task.id), [20]);
});

test('putting a task at To do whose session was deleted in another project has Claude start on none', () => {
  // Given
  const changes: Partial<Task> = { projectId: 2 };

  // When
  const started = startedFrom(changes, WITHOUT_SESSIONS);

  // Then
  assert.deepEqual(started, []);
});
