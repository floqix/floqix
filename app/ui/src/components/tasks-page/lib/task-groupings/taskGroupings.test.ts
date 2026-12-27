// Tests for the groups Group by puts the Tasks page's rows in (taskGroupings.ts and the
// groupings it lists). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Project, Task } from '../../../../lib/bridge.ts';
import type { TaskGroup } from '../taskGroup.ts';
import { TaskGroupings } from './taskGroupings.ts';

// A task with the ID id, named name, with what's given; to do, with no project,
// description or priority otherwise.
function task(id: number, name: string, fields: Partial<Task> = {}): Task {
  return { id, name, description: '', projectId: null, status: 'todo', priority: 'none', createdAt: id * 1000, ...fields };
}

function project(id: number, name: string): Project {
  return { id, name, path: `/projects/${name}`, open: true };
}

const PROJECTS = [project(1, 'Website'), project(2, 'Garden')];

const ids = (tasks: Task[]) => tasks.map((each) => each.id);

// Each group as its key and the IDs of the tasks in it.
const groupIds = (groups: TaskGroup[]) => groups.map((group) => [group.key, ids(group.tasks)]);

test('grouping by status puts the tasks under each status in turn, leaving out a status with none', () => {
  // Given
  const tasks = [task(1, 'A', { status: 'done' }), task(2, 'B', { status: 'todo' }), task(3, 'C', { status: 'done' })];

  // When
  const groups = TaskGroupings.STATUS.groups(tasks, PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [
    ['todo', [2]],
    ['done', [1, 3]],
  ]);
});

test("grouping by project puts the tasks under each project in the sidebar's order, then those in none", () => {
  // Given
  const tasks = [task(1, 'A', { projectId: 2 }), task(2, 'B', { projectId: null }), task(3, 'C', { projectId: 1 }), task(4, 'D', { projectId: 2 })];

  // When
  const groups = TaskGroupings.PROJECT.groups(tasks, PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [
    ['1', [3]],
    ['2', [1, 4]],
    ['none', [2]],
  ]);
});

test("a task whose project is gone goes under No project", () => {
  // Given
  const tasks = [task(1, 'A', { projectId: 9 }), task(2, 'B', { projectId: 1 })];

  // When
  const groups = TaskGroupings.PROJECT.groups(tasks, PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [
    ['1', [2]],
    ['none', [1]],
  ]);
});

test('with no grouping, every task is in one group', () => {
  // Given
  const tasks = [task(1, 'A', { status: 'done' }), task(2, 'B', { projectId: 1 })];

  // When
  const groups = TaskGroupings.NONE.groups(tasks, PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [['all', [1, 2]]]);
});
