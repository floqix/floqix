// Tests for which tasks a change to them has Claude start on (taskStarts.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../../../../lib/bridge.ts';
import { TaskFields } from '../../../../lib/taskFields.ts';
import { TaskStarts } from './taskStarts.ts';

// A task at each status, in the order the status menu has them, all in one project.
const TASKS = TaskFields.STATUSES.map(({ value }, index): Task => ({ id: index + 1, name: value, description: '', projectId: 1, status: value, priority: 'none', createdAt: 0 }));

// The statuses that the tasks Claude starts on had before changes, made to every one of
// TASKS alike.
function startedFrom(changes: Partial<Task>) {
  const after = TASKS.map((task): Task => ({ ...task, ...changes }));
  return TaskStarts.of(TASKS, after).map((task) => task.name);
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
