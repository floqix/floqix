// Tests for telling whether claude runs a task in the background, and when it has yet to
// tell Claude that one ended (TaskNotifications in taskNotifications.main.ts). The
// messages are written as claude 2.1.332 printed them in stream-json, run against a
// stand-in for the model's API. npm test runs them.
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

// claude listing the tasks it runs in the background (tasks), as it does each time they
// change.
function listed(...tasks: Task[]): StreamMessage {
  return {
    type: 'system',
    subtype: 'background_tasks_changed',
    tasks: tasks.map((task) => ({ task_id: task.id, run_id: task.run, task_type: 'local_bash', description: 'Wait in the background' })),
  };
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

test('a task runs in the background while claude lists it', () => {
  const tracker = new TaskNotifications();
  assert.equal(tracker.running(), false);
  tracker.read(listed(COMMAND));
  assert.equal(tracker.running(), true);
  tracker.read(listed(COMMAND, SUBAGENT));
  tracker.read(listed(SUBAGENT));
  assert.equal(tracker.running(), true);
  tracker.read(listed());
  assert.equal(tracker.running(), false);
});

test('a command left in the background after the answer leaves something at work until Claude has been told it ended', () => {
  const tracker = new TaskNotifications();
  const atWork = () => tracker.running() || tracker.pending();
  // Claude starts the command in the background, and answers while it runs.
  tracker.read(listed(COMMAND));
  tracker.read(started(COMMAND, true));
  tracker.read(result());
  assert.equal(atWork(), true);
  // It ends: claude says so before it takes the command off its list, so there's no
  // moment in between with nothing at work.
  const end: StreamMessage[] = [
    { type: 'system', subtype: 'task_updated', task_id: COMMAND.id, run_id: COMMAND.run, patch: { status: 'completed', end_time: 1797724779973 } },
    ended(COMMAND),
    listed(),
  ];
  for (const message of end) {
    tracker.read(message);
    assert.equal(atWork(), true);
  }
  assert.equal(tracker.running(), false);
  // The turn claude starts by itself tells Claude.
  tracker.read({ type: 'system', subtype: 'init' });
  tracker.read(result(COMMAND));
  assert.equal(atWork(), false);
});

test('end forgets the tasks and what was left to tell', () => {
  const tracker = new TaskNotifications();
  tracker.read(listed(COMMAND, OTHER_COMMAND));
  tracker.read(started(COMMAND, true));
  tracker.read(started(OTHER_COMMAND, true));
  tracker.read(ended(COMMAND));
  tracker.end();
  assert.equal(tracker.running(), false);
  assert.equal(tracker.pending(), false);
  // A task forgotten is not told once it ends.
  tracker.read(ended(OTHER_COMMAND));
  assert.equal(tracker.pending(), false);
});
