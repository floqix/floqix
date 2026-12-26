// Tests for the tool that the Claude of any session creates a task with
// (createTaskTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import { CreateTaskTool } from './createTaskTool.main.ts';

// The tool in the session whose ID is tabId, among sessions: S-2, in no project, or S-3, in
// Garden.
function toolOf(sessions: MockSavedTabs, tabId = MockSavedTabs.ON_NO_TASK) {
  return new CreateTaskTool(sessions.savedTasks(), sessions.allSessions(), tabId);
}

test('the task Claude creates is on the Tasks page after the others, at No status, with the session it is from', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOf(sessions);

  // When
  tool.call({ name: 'Mulch the beds', description: 'Straw will do.', project: 'Garden' });

  // Then
  const [, created] = sessions.saved.tasks ?? [];
  const createdBy = { tabId: 2, title: 'Session 2' };
  const expected = { id: 13, name: 'Mulch the beds', description: 'Straw will do.', projectId: 1, status: 'none', priority: 'none', createdAt: created?.createdAt, createdBy };
  assert.deepEqual(created, expected);
});

test("Claude is told the task's ID and project, and that it waits for you to start it", () => {
  // Given
  const tool = toolOf(new MockSavedTabs());

  // When
  const answer = tool.call({ name: 'Mulch the beds', project: 'Garden' });

  // Then
  assert.deepEqual(answer, { text: 'Created T-13: Mulch the beds, in the project Garden. Claude picks it up once the user starts it on the Tasks page.' });
});

test("a task is for the session's own project, unless Claude names another, or none", () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addProject({ id: 2, name: 'Orchard' });
  const tool = toolOf(sessions, MockSavedTabs.ON_TASK);

  // When
  for (const project of [undefined, 'orchard', 'No project']) tool.call({ name: `For ${project}`, project });

  // Then
  assert.deepEqual(sessions.saved.tasks?.slice(1).map((task) => task.projectId), [1, 2, null]);
});

test('a session in no project creates tasks in none, as Claude is told', () => {
  // Given
  const tool = toolOf(new MockSavedTabs());

  // When
  const { text } = tool.call({ name: 'Mulch the beds' });

  // Then
  assert.match(text, /^Created T-13: Mulch the beds, in no project\./);
});

test('a project that there is none of is an error that names them all, and creates nothing', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOf(sessions);

  // When
  const { text, isError } = tool.call({ name: 'Mulch the beds', project: 'Orchard' });

  // Then
  const says = text.startsWith('No project is called Orchard.') && text.includes('Garden');
  assert.deepEqual({ says, isError, tasks: sessions.saved.tasks?.length }, { says: true, isError: true, tasks: 1 });
});

test('a name is put on one line, as the Tasks page has it', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOf(sessions);

  // When
  tool.call({ name: ' Mulch\n  the beds ' });

  // Then
  assert.equal(sessions.saved.tasks?.at(-1)?.name, 'Mulch the beds');
});

test('a name that is missing, blank or longer than a task takes is an error that says so', () => {
  // Given
  const tool = toolOf(new MockSavedTabs());
  const inputs = [undefined, {}, { name: ' \n ' }, { name: 'M'.repeat(101) }];

  // When
  const answers = inputs.map((input) => tool.call(input));

  // Then
  const missing = { text: 'name must say what there is to do.', isError: true };
  const long = { text: "name must be at most 100 characters, and it's 101. The rest can go in description.", isError: true };
  assert.deepEqual(answers, [missing, missing, missing, long]);
});

test('a name as long as a task takes is no error', () => {
  // Given
  const tool = toolOf(new MockSavedTabs());

  // When
  const answer = tool.call({ name: 'M'.repeat(100) });

  // Then
  assert.equal(answer.isError, undefined);
});

test('the same task again, as when both calls of one that timed out come late, is there once', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOf(sessions);
  const input = { name: 'Mulch the beds', description: 'Straw will do.' };

  // When
  tool.call(input);
  tool.call(input);

  // Then
  assert.equal(sessions.saved.tasks?.length, 2);
});

test('Claude is told which task that is, and where it stands', () => {
  // Given
  const tool = toolOf(new MockSavedTabs());
  tool.call({ name: 'Mulch the beds' });

  // When
  const answer = tool.call({ name: 'Mulch the beds' });

  // Then
  assert.deepEqual(answer, { text: "This session has created that task already, so nothing changed: it's T-13: Mulch the beds, at No status." });
});

test('a task that differs, or that another session creates, is a task of its own', () => {
  // Given
  const sessions = new MockSavedTabs();
  const [mine, another] = [toolOf(sessions), toolOf(sessions, MockSavedTabs.ON_TASK)];
  mine.call({ name: 'Mulch the beds' });

  // When
  mine.call({ name: 'Mulch the beds', description: 'Straw will do.' });
  mine.call({ name: 'Mulch the beds', project: 'Garden' });
  another.call({ name: 'Mulch the beds', project: 'No project' });

  // Then
  assert.deepEqual(sessions.saved.tasks?.map((task) => task.id), [12, 13, 14, 15, 16]);
});

test('a task that is done can be created again, as for work that comes back', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOf(sessions);
  tool.call({ name: 'Mulch the beds' });
  const tasks = sessions.savedTasks();
  tasks.setStatus(tasks.all()[1], 'done');

  // When
  tool.call({ name: 'Mulch the beds' });

  // Then
  assert.deepEqual(sessions.statuses(), ['doing', 'done', 'none']);
});
