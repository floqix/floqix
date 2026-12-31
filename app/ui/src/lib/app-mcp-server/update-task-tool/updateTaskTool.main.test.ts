// Tests for the tool Claude changes a task with, any one by its ID, or the one its session
// works on (updateTaskTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../../services/session-store/mockSavedTabs.main.ts';
import { SessionTask } from '../sessionTask.main.ts';
import { UpdateTaskTool } from './updateTaskTool.main.ts';

// The tool in S-2, which works on no task, or in S-3, which works on T-12, among sessions.
function toolOnNoTask(sessions: MockSavedTabs) {
  return new UpdateTaskTool(sessions.savedTasks(), sessions.allSessions(), MockSavedTabs.ON_NO_TASK);
}
function toolOnTask(sessions: MockSavedTabs) {
  return new UpdateTaskTool(sessions.savedTasks(), sessions.allSessions(), MockSavedTabs.ON_TASK, SessionTask.of(MockSavedTabs.ON_TASK, sessions.savedTasks()));
}

// T-12, as it is in sessions now.
function taskIn(sessions: MockSavedTabs) {
  return sessions.savedTasks().withDisplayId('T-12');
}

test('what Claude gives of a task is so on the Tasks page, with the session that reworded it, and the rest stays as it was', () => {
  // Given
  const sessions = new MockSavedTabs();
  const before = taskIn(sessions);

  // When
  toolOnNoTask(sessions).call({ id: 'T-12', description: 'The north bed first.', priority: 'Low' });

  // Then
  const expected = { ...before, description: 'The north bed first.', priority: 'low', changedBy: { tabId: 2, title: 'Session 2' } };
  assert.deepEqual(taskIn(sessions), expected);
});

test('Claude is told what each field that it changed was, to put it back if you ask it to', () => {
  // Given
  const tool = toolOnNoTask(new MockSavedTabs({ description: 'The south bed first.\nThen the north one.' }));

  // When
  const answer = tool.call({ id: 'T-12', name: 'Water the beds', description: 'All of them.', priority: 'No priority', project: 'No project' });

  // Then
  const expected = ['Changed T-12: Water the beds. Before the change:', 'Name: Water the tomatoes', 'Priority: High', 'Project: Garden', 'Description:', 'The south bed first.', 'Then the north one.'];
  assert.deepEqual(answer, { text: expected.join('\n') });
});

test('a name and a description that a task did not have are told as none', () => {
  // Given
  const tool = toolOnNoTask(new MockSavedTabs({ name: '', description: ' \n' }));

  // When
  const answer = tool.call({ id: 'T-12', name: 'Water the beds', description: 'All of them.' });

  // Then
  assert.deepEqual(answer, { text: 'Changed T-12: Water the beds. Before the change:\nName: none\nDescription: none' });
});

test('an empty description leaves the task with none', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  toolOnNoTask(sessions).call({ id: 'T-12', description: '' });

  // Then
  assert.equal(taskIn(sessions)?.description, '');
});

test('a task goes to the project Claude names, in capitals or not, or to none', () => {
  // Given
  const sessions = new MockSavedTabs();
  sessions.addProject({ id: 2, name: 'Orchard' });
  const tool = toolOnNoTask(sessions);

  // When
  const projects = ['orchard', 'No project'].map((project) => {
    tool.call({ id: 'T-12', project });
    return taskIn(sessions)?.projectId;
  });

  // Then
  assert.deepEqual(projects, [2, undefined]);
});

test('in a session that works on a task, Claude changes that one without its ID', () => {
  // Given
  const sessions = new MockSavedTabs();

  // When
  toolOnTask(sessions).call({ name: 'Water the beds' });

  // Then
  assert.equal(taskIn(sessions)?.name, 'Water the beds');
});

test('the same change again, as when both calls of one that timed out come late, changes nothing, and Claude is told', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOnNoTask(sessions);
  const input = { id: 'T-12', name: 'Water the beds', description: 'All of them.', priority: 'Low', project: 'No project' };
  tool.call(input);
  const before = sessions.saved;

  // When
  const answer = tool.call(input);

  // Then
  assert.deepEqual({ answer, same: sessions.saved === before }, { answer: { text: 'T-12 is like that already, so nothing changed.' }, same: true });
});

test('a task that waits at To do for a session to pick it up stays as you set it there with, and Claude is told why', () => {
  // Given
  const sessions = new MockSavedTabs({ status: 'todo' });
  const before = sessions.saved;

  // When
  const answer = toolOnNoTask(sessions).call({ id: 'T-12', description: 'The north bed first.' });

  // Then
  const text = "T-12 stays as it is, as the user has set it to To do, for a session to pick it up as it's written. They can change it on the Tasks page.";
  assert.deepEqual({ answer, same: sessions.saved === before }, { answer: { text }, same: true });
});

test('a task at To do whose session was deleted waits for none, so Claude can change it', () => {
  // Given
  const sessions = new MockSavedTabs({ status: 'todo', sessionDeleted: true });

  // When
  toolOnNoTask(sessions).call({ id: 'T-12', name: 'Water the beds' });

  // Then
  assert.equal(taskIn(sessions)?.name, 'Water the beds');
});

test("what a task can't take is an error that says so", () => {
  // Given
  const tool = toolOnNoTask(new MockSavedTabs());
  const inputs = [undefined, { id: 'T-12' }, { id: 'T-12', status: 'Done' }, { id: 'T-12', name: ' ' }, { id: 'T-12', priority: 'Highest' }];

  // When
  const answers = inputs.map((input) => tool.call(input));

  // Then
  const nothing = "Give what to change: name, description, priority or project. set_task_status sets a task's status.";
  const expected = [nothing, nothing, nothing, 'name must say what there is to do.', 'priority must be one of Urgent, High, Medium, Low, No priority.'];
  assert.deepEqual(answers, expected.map((text) => ({ text, isError: true })));
});

test('a project that there is none of is an error that names them all, and nothing else of the change is made', () => {
  // Given
  const sessions = new MockSavedTabs();
  const before = sessions.saved;

  // When
  const { text, isError } = toolOnNoTask(sessions).call({ id: 'T-12', name: 'Water the beds', project: 'Orchard' });

  // Then
  const says = text.startsWith('No project is called Orchard.') && text.includes('Garden');
  assert.deepEqual({ says, isError, same: sessions.saved === before }, { says: true, isError: true, same: true });
});

test('an ID that no task has, or none in a session that works on no task, is an error that says so', () => {
  // Given
  const tool = toolOnNoTask(new MockSavedTabs());

  // When
  const answers = [{ id: 'T-99', name: 'Water the beds' }, { name: 'Water the beds' }].map((input) => tool.call(input));

  // Then
  const none = 'No task has the ID T-99. list_tasks lists them all.';
  const which = 'This session works on no task, so give the ID of the one you mean, such as T-12. list_tasks lists them all.';
  assert.deepEqual(answers, [none, which].map((text) => ({ text, isError: true })));
});

test('Claude may give each priority by the name the Tasks page shows', () => {
  // Given
  const sessions = new MockSavedTabs();
  const tool = toolOnNoTask(sessions);
  const labels = tool.definition.inputSchema.properties.priority.enum;

  // When
  const priorities = labels.map((priority) => {
    tool.call({ id: 'T-12', priority });
    return taskIn(sessions)?.priority;
  });

  // Then
  assert.deepEqual(priorities, ['urgent', 'high', 'medium', 'low', 'none']);
});
