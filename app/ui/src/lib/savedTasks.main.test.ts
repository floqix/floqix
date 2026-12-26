// Tests for the tasks on the Tasks page, as any session's Claude reads them, sets their
// statuses, adds to them, changes them and deletes them (savedTasks.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from './mockSavedTabs.main.ts';
import { SavedTasks, type ClaudeTaskChanges } from './savedTasks.main.ts';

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

test('there are no tasks before any session is saved, or while you have written none down', () => {
  // Given
  const { saved } = new MockSavedTabs();
  const savedTabs = [undefined, { ...saved, tasks: undefined }, { ...saved, tasks: [] }];

  // When
  const all = savedTabs.map((each) => new SavedTasks(() => each, () => {}, () => {}, () => {}).all());

  // Then
  assert.deepEqual(all, [[], [], []]);
});

test('a task Claude creates has the next ID, no status or priority, and the session that Claude created it in', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  sessions.savedTasks().create({ name: 'Mulch the beds', description: 'Straw will do.', projectId: 1 }, MockSavedTabs.ON_NO_TASK);

  // Then
  const created = sessions.saved.tasks?.at(-1);
  const createdBy = { tabId: 2, title: 'Session 2' };
  const expected = { id: 13, name: 'Mulch the beds', description: 'Straw will do.', projectId: 1, status: 'none', priority: 'none', createdAt: created?.createdAt, createdBy };
  assert.deepEqual(created, expected);
});

test('the first task there is has the ID 1, and those after it go on from there', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.saved = { ...sessions.saved, tasks: undefined, nextTaskId: undefined };
  const tasks = sessions.savedTasks();

  // When
  for (const name of ['Mulch the beds', 'Sow the peas']) tasks.create({ name, description: '', projectId: null }, MockSavedTabs.ON_NO_TASK);

  // Then
  assert.deepEqual(tasks.all().map((task) => task.id), [1, 2]);
});

test('a task gets the ID after the one it was given when you have created a task with that one in the same moment', () => {
  // Given
  const sessions = new MockSavedTabs();
  const created = sessions.savedTasks().create({ name: 'Mulch the beds', description: '', projectId: null }, MockSavedTabs.ON_NO_TASK);
  const yours = new MockSavedTabs();
  yours.addTask({ id: 13, name: 'Sow the peas' });

  // When
  const { tasks, nextTaskId } = SavedTasks.withNew({ ...yours.saved, nextTaskId: 14 }, created);

  // Then
  assert.deepEqual({ ids: tasks?.map((task) => task.id), nextTaskId }, { ids: [12, 13, 14], nextTaskId: 15 });
});

test('a task of yours that Claude rewords keeps the session it did so in, and the others stay as they are', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds' });
  const tasks = sessions.savedTasks();
  const [task, other] = tasks.all();

  // When
  tasks.change(task, { name: 'Water the beds', priority: 'low' }, MockSavedTabs.ON_NO_TASK);

  // Then
  const changed = { ...task, name: 'Water the beds', priority: 'low', changedBy: { tabId: 2, title: 'Session 2' } };
  assert.deepEqual(tasks.all(), [changed, other]);
});

test('a task keeps the session that last changed its description', () => {
  // Given
  const sessions = new MockSavedTabs({ changedBy: { tabId: 2, title: 'Session 2' } });
  const tasks = sessions.savedTasks();
  const [task] = tasks.all();

  // When
  tasks.change(task, { description: 'The north bed first.' }, MockSavedTabs.ON_TASK);

  // Then
  assert.deepEqual(tasks.all()[0].changedBy, { tabId: 3, title: 'Water the tomatoes' });
});

test('a task whose words stay yours, or were never yours, keeps no session that changed it', () => {
  // Given
  const [yours, claudes] = [new MockSavedTabs(), new MockSavedTabs({ createdBy: { tabId: 3, title: 'Water the tomatoes' } })];
  const change = (sessions: MockSavedTabs, changes: ClaudeTaskChanges) => {
    const tasks = sessions.savedTasks();
    tasks.change(tasks.all()[0], changes, MockSavedTabs.ON_NO_TASK);
  };

  // When
  change(yours, { priority: 'low', projectId: null });
  change(claudes, { description: 'The north bed first.' });

  // Then
  assert.deepEqual([yours, claudes].map((sessions) => sessions.saved.tasks?.[0].changedBy), [undefined, undefined]);
});

test('the tasks Claude deletes are gone, the others keep their order, and a new one still gets an ID that none has had', () => {
  // Given
  const sessions = new MockSavedTabs();
  for (const [id, name] of [[4, 'Mulch the beds'], [7, 'Sow the peas'], [9, 'Stake the beans']] as const) sessions.addTask({ id, name });
  const tasks = sessions.savedTasks();
  const [first, , third] = tasks.all();

  // When
  tasks.delete([first, third]);
  tasks.create({ name: 'Prune the roses', description: '', projectId: null }, MockSavedTabs.ON_NO_TASK);

  // Then
  assert.deepEqual(tasks.all().map((task) => task.id), [4, 9, 13]);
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
