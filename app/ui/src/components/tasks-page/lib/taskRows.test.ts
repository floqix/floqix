// Tests for which tasks the Tasks page's table shows, in what order and under which
// headings (taskRows.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Project, Tab, Task } from '../../../lib/bridge.ts';
import { TaskRows, type TaskGroup } from './taskRows.ts';

// A task with the ID id, named name, with what's given; to do, with no project,
// description or priority otherwise.
function task(id: number, name: string, fields: Partial<Omit<Task, 'id' | 'name'>> = {}): Task {
  return { id, name, description: '', projectId: null, status: 'todo', priority: 'none', createdAt: id * 1000, ...fields };
}

function project(id: number, name: string): Project {
  return { id, name, path: `/projects/${name}`, open: true };
}

// The session that works on the task with the ID taskId, with what's given; with nothing
// new in it otherwise.
function session(taskId: number, fields: Partial<Tab> = {}): Tab {
  return { id: 100 + taskId, title: `Session ${taskId}`, projectId: null, taskId, ...fields };
}

// Finds the session that works on a task among sessions, as Sessions does.
function among(sessions: Tab[]) {
  return (each: Task) => sessions.find((one) => one.taskId === each.id);
}

const PROJECTS = [project(1, 'Website'), project(2, 'Garden')];

const ids = (tasks: Task[]) => tasks.map((each) => each.id);

// Each group as its key and the IDs of the tasks in it.
const groupIds = (groups: TaskGroup[]) => groups.map((group) => [group.key, ids(group.tasks)]);

test('the search finds the words in a name or a description, in any case', () => {
  // Given
  const tasks = [task(1, 'Fix the login page'), task(2, 'Water the beds', { description: 'Check the LOGIN of the timer too.' }), task(3, 'Order compost')];

  // When
  const found = TaskRows.found(tasks, ' login ');

  // Then
  assert.deepEqual(ids(found), [1, 2]);
});

test('an empty search finds every task', () => {
  // Given
  const tasks = [task(1, 'Fix the login page'), task(2, 'Order compost')];

  // When
  const found = TaskRows.found(tasks, '   ');

  // Then
  assert.deepEqual(ids(found), [1, 2]);
});

test('sorting by priority puts the most urgent first, and tasks alike keep their order', () => {
  // Given
  const tasks = [task(1, 'A', { priority: 'low' }), task(2, 'B', { priority: 'urgent' }), task(3, 'C', { priority: 'none' }), task(4, 'D', { priority: 'low' }), task(5, 'E', { priority: 'high' })];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'priority', ascending: true }, PROJECTS, among([]));

  // Then
  assert.deepEqual(ids(sorted), [2, 5, 1, 4, 3]);
});

test('sorting the other way puts the least urgent first', () => {
  // Given
  const tasks = [task(1, 'A', { priority: 'low' }), task(2, 'B', { priority: 'urgent' }), task(3, 'C', { priority: 'high' })];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'priority', ascending: false }, PROJECTS, among([]));

  // Then
  assert.deepEqual(ids(sorted), [1, 3, 2]);
});

test('sorting by project goes by the names of the projects, with the tasks in no project after them', () => {
  // Given
  const tasks = [task(1, 'A', { projectId: null }), task(2, 'B', { projectId: 1 }), task(3, 'C', { projectId: 2 }), task(4, 'D', { projectId: 9 })];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'project', ascending: true }, PROJECTS, among([]));

  // Then
  assert.deepEqual(ids(sorted), [3, 2, 1, 4]);
});

test('sorting by status goes from no status, through to do, in progress, blocked, user input and review, to done', () => {
  // Given
  const tasks = [
    task(1, 'A', { status: 'done' }),
    task(2, 'B', { status: 'input' }),
    task(3, 'C', { status: 'todo' }),
    task(4, 'D', { status: 'review' }),
    task(5, 'E', { status: 'none' }),
    task(6, 'F', { status: 'blocked' }),
    task(7, 'G', { status: 'doing' }),
  ];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'status', ascending: true }, PROJECTS, among([]));

  // Then
  assert.deepEqual(ids(sorted), [5, 3, 7, 6, 2, 4, 1]);
});

test('sorting by session starts with what waits on you, then what Claude works on, and ends with the tasks that no session has', () => {
  // Given
  const tasks = [1, 2, 3, 4, 5, 6, 7].map((id) => task(id, 'A'));
  const sessions = [
    session(2),
    session(3, { waiting: { since: 1000, answered: false } }),
    session(4, { working: true }),
    session(5, { unseen: true }),
    session(6, { failed: true }),
    session(7, { asking: true, working: true }),
  ];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'session', ascending: true }, PROJECTS, among(sessions));

  // Then
  assert.deepEqual(ids(sorted), [7, 6, 5, 4, 3, 2, 1]);
});

test('sorting by session puts the tasks whose session was deleted between those with one and those that never had one', () => {
  // Given
  const tasks = [task(1, 'A'), task(2, 'B', { sessionDeleted: true }), task(3, 'C')];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'session', ascending: true }, PROJECTS, among([session(3)]));

  // Then
  assert.deepEqual(ids(sorted), [3, 2, 1]);
});

test('sorting by session the other way starts with the tasks that no session has', () => {
  // Given
  const tasks = [task(1, 'A'), task(2, 'B'), task(3, 'C')];
  const sessions = [session(1, { unseen: true }), session(2, { working: true })];

  // When
  const sorted = TaskRows.sorted(tasks, { column: 'session', ascending: false }, PROJECTS, among(sessions));

  // Then
  assert.deepEqual(ids(sorted), [3, 2, 1]);
});

test('grouping by status puts the tasks under each status in turn, leaving out a status with none', () => {
  // Given
  const tasks = [task(1, 'A', { status: 'done' }), task(2, 'B', { status: 'todo' }), task(3, 'C', { status: 'done' })];

  // When
  const groups = TaskRows.grouped(tasks, 'status', PROJECTS);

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
  const groups = TaskRows.grouped(tasks, 'project', PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [
    ['1', [3]],
    ['2', [1, 4]],
    ['null', [2]],
  ]);
});

test("a task whose project is gone goes under No project", () => {
  // Given
  const tasks = [task(1, 'A', { projectId: 9 }), task(2, 'B', { projectId: 1 })];

  // When
  const groups = TaskRows.grouped(tasks, 'project', PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [
    ['1', [2]],
    ['null', [1]],
  ]);
});

test('with no grouping, every task is in one group', () => {
  // Given
  const tasks = [task(1, 'A', { status: 'done' }), task(2, 'B', { projectId: 1 })];

  // When
  const groups = TaskRows.grouped(tasks, 'none', PROJECTS);

  // Then
  assert.deepEqual(groupIds(groups), [['all', [1, 2]]]);
});

test('a range has the tasks from one row to another, both included', () => {
  // Given
  const groups = TaskRows.grouped([task(4, 'A'), task(2, 'B'), task(3, 'C'), task(1, 'D')], 'none', PROJECTS);

  // When
  const range = TaskRows.range(groups, 4, 3);

  // Then
  assert.deepEqual(range, [4, 2, 3]);
});

test('a range up the table has the same tasks as one down it', () => {
  // Given
  const groups = TaskRows.grouped([task(4, 'A'), task(2, 'B'), task(3, 'C'), task(1, 'D')], 'none', PROJECTS);

  // When
  const range = TaskRows.range(groups, 3, 4);

  // Then
  assert.deepEqual(range, [4, 2, 3]);
});

test('a range across groups follows the order the table shows them in', () => {
  // Given
  const tasks = [task(1, 'A', { status: 'done' }), task(2, 'B', { status: 'todo' }), task(3, 'C', { status: 'done' }), task(4, 'D', { status: 'todo' })];
  const groups = TaskRows.grouped(tasks, 'status', PROJECTS);

  // When
  const range = TaskRows.range(groups, 4, 1);

  // Then
  assert.deepEqual(range, [4, 1]);
});

test("a range from a task the table doesn't show has only the task it goes to", () => {
  // Given
  const groups = TaskRows.grouped([task(1, 'A'), task(2, 'B')], 'none', PROJECTS);

  // When
  const range = TaskRows.range(groups, 9, 2);

  // Then
  assert.deepEqual(range, [2]);
});
