// Tests for which statuses the Tasks page's table shows (statusFilter.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Task } from '../../../lib/bridge.ts';
import { TaskStatuses } from '../../../lib/task-status/taskStatuses.ts';
import { StatusFilter } from './statusFilter.ts';

// A task at each status, in the order the menu lists them, whose ID is its position there.
const TASKS = TaskStatuses.ALL.map(({ text }, index): Task => ({ id: index + 1, name: text, description: '', projectId: null, status: text, priority: 'none', createdAt: 0 }));

const statuses = (tasks: Task[]) => tasks.map((task) => task.status);

test('at first it shows the tasks at every status but Done', () => {
  // Given
  const filter = StatusFilter.DEFAULT;

  // When
  const shown = filter.shown(TASKS);

  // Then
  assert.deepEqual(statuses(shown), ['none', 'todo', 'doing', 'blocked', 'input', 'review']);
});

test('a status added is shown, with its tasks in the order they were in', () => {
  // Given
  const filter = StatusFilter.DEFAULT.without('none').without('todo');

  // When
  const shown = filter.with('done', 'none').shown(TASKS);

  // Then
  assert.deepEqual(statuses(shown), ['none', 'doing', 'blocked', 'input', 'review', 'done']);
});

test('a status taken out is hidden', () => {
  // Given
  const filter = StatusFilter.ALL;

  // When
  const shown = filter.without('blocked').shown(TASKS);

  // Then
  assert.deepEqual(statuses(shown), ['none', 'todo', 'doing', 'input', 'review', 'done']);
});

test('adding a status already shown changes nothing', () => {
  // Given
  const filter = StatusFilter.DEFAULT;

  // When
  const label = filter.with('review').label();

  // Then
  assert.equal(label, 'All but Done');
});

test('its label names the one status hidden or shown, and otherwise counts those shown', () => {
  // Given
  const onlyReview = ['none', 'todo', 'doing', 'blocked', 'input'] as const;
  const review = onlyReview.reduce((filter, status) => filter.without(status), StatusFilter.DEFAULT);
  const filters = [StatusFilter.ALL, StatusFilter.DEFAULT, StatusFilter.DEFAULT.without('todo'), review, review.without('review')];

  // When
  const labels = filters.map((filter) => filter.label());

  // Then
  assert.deepEqual(labels, ['All', 'All but Done', '5 statuses', 'Review', 'None']);
});
