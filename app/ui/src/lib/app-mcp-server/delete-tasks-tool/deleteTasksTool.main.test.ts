// Tests for the tool that the Claude of any session deletes tasks with
// (deleteTasksTool.main.ts), and what the chat asks you then (deletionRequest.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../../services/session-store/mockSavedTabs.main.ts';
import { DeleteTasksTool } from './deleteTasksTool.main.ts';

// T-12, T-13 and T-14, in that order.
function threeTasks() {
  const sessions = new MockSavedTabs();
  sessions.addTask({ id: 13, name: 'Mulch the beds' });
  sessions.addTask({ id: 14, name: 'Sow the peas' });
  return sessions;
}

// The IDs of the tasks in sessions.
function idsIn(sessions: MockSavedTabs) {
  return sessions.saved.tasks?.map((task) => task.id);
}

test('the chat asks you once for all the tasks of a call, each on a line by its ID and name', () => {
  // Given
  const tool = new DeleteTasksTool(threeTasks().savedTasks());

  // When
  const { permission } = tool.asks({ ids: ['T-12', 'T-14'] });

  // Then
  const { question, reason, subject, allowLabel } = permission ?? {};
  const expected = {
    question: 'Do you want to delete these 2 tasks?',
    reason: "This can't be undone.",
    subject: 'T-12: Water the tomatoes\nT-14: Sow the peas',
    allowLabel: undefined,
  };
  assert.deepEqual({ question, reason, subject, allowLabel }, expected);
});

test('it asks about one task as one', () => {
  // Given
  const tool = new DeleteTasksTool(threeTasks().savedTasks());

  // When
  const { permission } = tool.asks({ ids: ['t-13', 'T-13'] });

  // Then
  assert.deepEqual([permission?.question, permission?.subject], ['Do you want to delete this task?', 'T-13: Mulch the beds']);
});

test('your Allow deletes the tasks, and leaves the others', () => {
  // Given
  const sessions = threeTasks();
  const { permission } = new DeleteTasksTool(sessions.savedTasks()).asks({ ids: ['T-12', 'T-14'] });

  // When
  permission?.allowed();

  // Then
  assert.deepEqual(idsIn(sessions), [13]);
});

test('Claude is told which tasks are gone once you have allowed it, and the same when it calls again', () => {
  // Given
  const tool = new DeleteTasksTool(threeTasks().savedTasks());
  const input = { ids: ['T-12', 'T-14'] };
  tool.asks(input).permission?.allowed();

  // When
  const answers = [tool.call(input), tool.call(input), tool.call({ ids: ['T-14'] })];

  // Then
  const both = { text: 'Deleted 2 tasks:\nT-12: Water the tomatoes\nT-14: Sow the peas' };
  assert.deepEqual(answers, [both, both, { text: 'Deleted T-14: Sow the peas.' }]);
});

test('you are asked only about the tasks that are still there, and not at all when none is', () => {
  // Given
  const tool = new DeleteTasksTool(threeTasks().savedTasks());
  tool.asks({ ids: ['T-12'] }).permission?.allowed();

  // When
  const subjects = [['T-12', 'T-13'], ['T-12']].map((ids) => tool.asks({ ids }).permission?.subject);

  // Then
  assert.deepEqual(subjects, ['T-13: Mulch the beds', undefined]);
});

test('a call that Claude Code made without asking you deletes nothing, and says so', () => {
  // Given
  const sessions = threeTasks();

  // When
  const answer = new DeleteTasksTool(sessions.savedTasks()).call({ ids: ['T-12'] });

  // Then
  assert.deepEqual(
    { isError: answer.isError, told: answer.text.startsWith("The user wasn't asked, so nothing has changed"), ids: idsIn(sessions) },
    { isError: true, told: true, ids: [12, 13, 14] },
  );
});

test("you aren't asked when Claude asks wrongly, and it's told why", () => {
  // Given
  const tool = new DeleteTasksTool(threeTasks().savedTasks());
  const inputs = [{}, { ids: [] }, { ids: ['T-12', 'T-98', 'T-99'] }, { ids: Array.from({ length: 51 }, (_, index) => `T-${index + 1}`) }];

  // When
  const answers = inputs.map((input) => ({ asks: tool.asks(input).permission, ...tool.call(input) }));

  // Then
  const none = 'Give the IDs of the tasks to delete, such as T-12. list_tasks lists them all.';
  const unknown = 'No task has the ID T-98 or T-99, so nothing was deleted. list_tasks lists them all.';
  const many = 'Give at most 50 tasks at a time, so that the user can look them over.';
  assert.deepEqual(answers, [none, none, unknown, many].map((text) => ({ asks: undefined, text, isError: true })));
});
