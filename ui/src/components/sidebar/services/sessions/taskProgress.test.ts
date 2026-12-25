// Tests for how a task's status follows the session that works on it (taskProgress.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab, Task } from '../../../../lib/bridge.ts';
import { TaskFields } from '../../../../lib/taskFields.ts';
import { TaskProgress, type TaskEvent } from './taskProgress.ts';

// A task at each status, in the order the status menu has them, and a session on each.
const TASKS = TaskFields.STATUSES.map(({ value }, index): Task => ({ id: index + 1, name: value, description: '', projectId: null, status: value, priority: 'none', createdAt: 0 }));
const TABS = TASKS.map((task): Tab => ({ id: task.id + 100, title: task.name, projectId: null, taskId: task.id }));

// Where event leaves a task at each status, for those it moves.
function moves(event: TaskEvent) {
  const after = TaskProgress.after(event, TABS, TASKS);
  return TASKS.flatMap(({ status }, index) => (after[index].status === status ? [] : [`${status} → ${after[index].status}`]));
}

test('a task at To do is in progress once Claude is asked to pick it up', () => {
  // Given
  const event = 'picked-up';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['todo → doing']);
});

test('stopping a session before Claude picks its task up leaves the task without a status', () => {
  // Given
  const event = 'stopped-waiting';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['todo → none']);
});

test('a message puts a task that waited on you back in progress, but not one still to be picked up, done or at no status', () => {
  // Given
  const event = 'message';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['blocked → doing', 'input → doing', 'review → doing']);
});

test('a task that waited on your answer is in progress once Claude goes on', () => {
  // Given
  const event = 'working';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['input → doing']);
});

test('a task in progress waits on you while Claude asks you something', () => {
  // Given
  const event = 'asking';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['doing → input']);
});

test("a task in progress waits on you once Claude is done without setting its status, and one Claude set stays", () => {
  // Given
  const event = 'done';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['doing → input']);
});

test('an error blocks a task that Claude was working on, or waited on you for', () => {
  // Given
  const event = 'failed';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['doing → blocked', 'input → blocked']);
});

test("deleting a task's session takes the status off a task that nothing works on any more", () => {
  // Given
  const event = 'deleted';

  // When
  const moved = moves(event);

  // Then
  assert.deepEqual(moved, ['todo → none', 'doing → none', 'input → none']);
});

test('only the tasks of the sessions it happened in move', () => {
  // Given
  const doing = (id: number): Task => ({ ...TASKS[0], id, status: 'doing' });
  const session: Tab = { id: 7, title: 'Session 7', projectId: null, taskId: 2 };

  // When
  const after = TaskProgress.after('done', [session], [doing(1), doing(2)]);

  // Then
  assert.deepEqual(after.map((task) => task.status), ['doing', 'input']);
});

test('the tasks are the same list when none of them moves, so nothing is saved again', () => {
  // Given
  const onNoTask: Tab = { id: 7, title: 'Session 7', projectId: null };

  // When
  const after = TaskProgress.after('done', [onNoTask], TASKS);

  // Then
  assert.equal(after, TASKS);
});
