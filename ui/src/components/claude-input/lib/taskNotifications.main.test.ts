// Tests for telling when claude has yet to tell Claude that a task in the background
// ended (TaskNotifications in taskNotifications.main.ts). The messages are written
// as claude 2.1.332 printed them in stream-json, run against a stand-in for the model's
// API. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { StreamMessage } from './interfaces/StreamMessage.main.ts';
import { TaskNotifications } from './taskNotifications.main.ts';
import type { Task } from './interfaces/Task.ts';

const COMMAND: Task = { id: 'b2gojv064', run: '0mxct1ahd-7141334e' };
const OTHER_COMMAND: Task = { id: 'b6ptizd7v', run: '0mxct7ue0-84e5b5b4' };
const SUBAGENT: Task = { id: 'ac5e7735227a13430', run: '0mxcta9w9-e086e93b' };

// claude saying a task has started, in the background or not.
function started(task: Task, background: boolean): StreamMessage {
  return { type: 'system', subtype: 'task_started', task_id: task.id, run_id: task.run, is_backgrounded: background };
}

// claude saying a task has ended, as it does of each, in the background or not.
function ended(task: Task, fields: Partial<StreamMessage> = {}): StreamMessage {
  return { type: 'system', subtype: 'task_notification', task_id: task.id, run_id: task.run, status: 'completed', ...fields };
}

// The end of a turn: one you started, or with origin, one claude started by itself to
// tell Claude that the task ended.
function result(origin?: Task): StreamMessage {
  const end: StreamMessage = { type: 'result', subtype: 'success', is_error: false, result: 'Done.' };
  return origin ? { ...end, origin: { kind: 'task-notification', runId: origin.run } } : end;
}

// What claude echoes as it tells Claude, within the turn it works on, that the task ended.
function echo(task: Task): StreamMessage {
  return {
    type: 'user',
    isReplay: true,
    origin: { kind: 'task-notification', runId: task.run },
    message: { content: `<task-notification>\n<task-id>${task.id}</task-id>\n<status>completed</status>\n</task-notification>` },
  };
}

test('a command that ends in the background as Claude answers is told in a turn claude starts by itself', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(COMMAND, true));
  assert.equal(tracker.pending(), false);
  tracker.read(ended(COMMAND));
  assert.equal(tracker.pending(), true);
  // The turn it ended in, such as one the model's API failed, doesn't tell Claude of it.
  tracker.read({ type: 'result', subtype: 'success', is_error: true, result: 'API Error: 500 Fake outage.' });
  assert.equal(tracker.pending(), true);
  tracker.read(result(COMMAND));
  assert.equal(tracker.pending(), false);
});

test('one that claude tells Claude of within its turn leaves nothing to tell', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(COMMAND, true));
  tracker.read(ended(COMMAND));
  tracker.read(echo(COMMAND));
  assert.equal(tracker.pending(), false);
  tracker.read(result());
  assert.equal(tracker.pending(), false);
});

test('two that end together are told in a turn each', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(COMMAND, true));
  tracker.read(started(OTHER_COMMAND, true));
  tracker.read(ended(COMMAND));
  tracker.read(ended(OTHER_COMMAND));
  tracker.read(result());
  tracker.read(result(COMMAND));
  assert.equal(tracker.pending(), true);
  tracker.read(result(OTHER_COMMAND));
  assert.equal(tracker.pending(), false);
});

test('a subagent in the foreground, whose result Claude has already, leaves nothing to tell', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(SUBAGENT, false));
  tracker.read(ended(SUBAGENT));
  assert.equal(tracker.pending(), false);
});

test('a task that moves to the background as it runs is told once it ends', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(SUBAGENT, false));
  tracker.read({ type: 'system', subtype: 'task_updated', task_id: SUBAGENT.id, run_id: SUBAGENT.run, patch: { is_backgrounded: true } });
  tracker.read(ended(SUBAGENT));
  assert.equal(tracker.pending(), true);
});

test('a task a subagent started is told to that subagent, not to Claude', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(COMMAND, true));
  tracker.read(ended(COMMAND, { owned_by_subagent: true }));
  assert.equal(tracker.pending(), false);
});

test('clear forgets what was left to tell', () => {
  const tracker = new TaskNotifications();
  tracker.read(started(COMMAND, true));
  tracker.read(ended(COMMAND));
  tracker.clear();
  assert.equal(tracker.pending(), false);
});
