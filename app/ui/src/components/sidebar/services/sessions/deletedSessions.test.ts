// Tests for which tasks are marked as having had their session deleted
// (deletedSessions.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab, Task } from '../../../../lib/bridge.ts';
import { TaskStatuses } from '../../../../lib/task-status/taskStatuses.ts';
import { DeletedSessions } from './deletedSessions.ts';

// A task at each status, in the order the status menu has them, and a session on each.
const TASKS = TaskStatuses.ALL.map(({ text }, index): Task => ({ id: index + 1, name: text, description: '', projectId: null, status: text, priority: 'none', createdAt: 0 }));
const TABS = TASKS.map((task): Tab => ({ id: task.id + 100, title: task.name, projectId: null, taskId: task.id }));

test("deleting a task's session leaves the task's status as it was, whichever it is", () => {
  // Given
  const gone = TABS;

  // When
  const after = DeletedSessions.marked(TASKS, gone);

  // Then
  assert.deepEqual(after, TASKS.map((task) => ({ ...task, sessionDeleted: true })));
});

test('only the tasks of the sessions deleted are marked', () => {
  // Given
  const gone = [TABS[2]];

  // When
  const after = DeletedSessions.marked(TASKS, gone);

  // Then
  assert.deepEqual(after.filter((task) => task.sessionDeleted).map((task) => task.name), ['doing']);
});

test('the tasks are the same list when the session deleted worked on none, so nothing is saved again', () => {
  // Given
  const onNoTask: Tab = { id: 7, title: 'Session 7', projectId: null };

  // When
  const after = DeletedSessions.marked(TASKS, [onNoTask]);

  // Then
  assert.equal(after, TASKS);
});

test('a task Claude starts on again is no longer marked, and the others stay so', () => {
  // Given
  const marked = DeletedSessions.marked(TASKS, [TABS[1], TABS[2]]);

  // When
  const after = DeletedSessions.unmarked(marked, [marked[1]]);

  // Then
  assert.deepEqual(after.filter((task) => task.sessionDeleted).map((task) => task.name), ['doing']);
});
