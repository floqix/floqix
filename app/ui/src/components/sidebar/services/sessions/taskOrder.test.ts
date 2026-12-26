// Tests for the order you keep your tasks in (taskOrder.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../../../../lib/bridge.ts';
import { TaskOrder } from './taskOrder.ts';

// Tasks with the IDs 1 to 5, in that order.
const TASKS = [1, 2, 3, 4, 5].map((id): Task => ({ id, name: `Task ${id}`, description: '', projectId: null, status: 'none', priority: 'none', createdAt: 0 }));

const ids = (tasks: Task[]) => tasks.map((task) => task.id);

test('a task dragged down goes right after the one whose position it takes', () => {
  // Given
  const dragged = 2;
  const over = 4;

  // When
  const moved = TaskOrder.withMoved(TASKS, dragged, over);

  // Then
  assert.deepEqual(ids(moved), [1, 3, 4, 2, 5]);
});

test('a task dragged up goes right before the one whose position it takes', () => {
  // Given
  const dragged = 4;
  const over = 2;

  // When
  const moved = TaskOrder.withMoved(TASKS, dragged, over);

  // Then
  assert.deepEqual(ids(moved), [1, 4, 2, 3, 5]);
});

test('a task takes the position it was dragged to among the tasks shown, and the hidden ones keep their order', () => {
  // Given
  const shown = (tasks: Task[]) => ids(tasks).filter((id) => id % 2 === 1);

  // When
  const moved = TaskOrder.withMoved(TASKS, 1, 5);

  // Then
  assert.deepEqual({ shown: shown(moved), all: ids(moved) }, { shown: [3, 5, 1], all: [2, 3, 4, 5, 1] });
});

test('a task dropped where another was that has gone since leaves the tasks as they were', () => {
  // Given
  const dragged = 2;
  const over = 9;

  // When
  const moved = TaskOrder.withMoved(TASKS, dragged, over);

  // Then
  assert.equal(moved, TASKS);
});

test('a task that has gone since it was picked up leaves the tasks as they were', () => {
  // Given
  const dragged = 9;
  const over = 2;

  // When
  const moved = TaskOrder.withMoved(TASKS, dragged, over);

  // Then
  assert.equal(moved, TASKS);
});
