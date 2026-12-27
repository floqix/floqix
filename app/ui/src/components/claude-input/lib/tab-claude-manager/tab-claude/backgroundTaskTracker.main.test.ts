// Tests for telling whether claude runs a task in the background, and when it has yet to
// tell Claude that one ended (BackgroundTaskTracker in backgroundTaskTracker.main.ts). The
// messages are written as claude 2.1.332 printed them in stream-json, run against a mock
// of the model's API. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { StreamMessage } from '../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import { BackgroundTaskTracker } from './backgroundTaskTracker.main.ts';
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

// What state says after tracker reads each of messages in turn.
function afterEach(tracker: BackgroundTaskTracker, messages: StreamMessage[], state: () => boolean) {
  return messages.map((message) => {
    tracker.read(message);
    return state();
  });
}

// A tracker that has read Claude start COMMAND in the background and answer while it
// runs.
function answeredWhileRunning() {
  const tracker = new BackgroundTaskTracker();
  // Claude starts the command in the background, and answers while it runs.
  tracker.read(listed(COMMAND));
  tracker.read(started(COMMAND, true));
  tracker.read(result());
  return tracker;
}

// What claude prints as COMMAND ends: it says so before it takes the command off its
// list, so there's no moment in between with nothing at work.
function commandEnd(): StreamMessage[] {
  return [
    { type: 'system', subtype: 'task_updated', task_id: COMMAND.id, run_id: COMMAND.run, patch: { status: 'completed', end_time: 1797724779973 } },
    ended(COMMAND),
    listed(),
  ];
}

// A tracker that has read two commands start in the background, and the first end.
function oneOfTwoEnded() {
  const tracker = new BackgroundTaskTracker();
  tracker.read(listed(COMMAND, OTHER_COMMAND));
  tracker.read(started(COMMAND, true));
  tracker.read(started(OTHER_COMMAND, true));
  tracker.read(ended(COMMAND));
  return tracker;
}

test('a command that ends in the background as Claude answers is told in a turn claude starts by itself', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  const messages: StreamMessage[] = [
    started(COMMAND, true),
    ended(COMMAND),
    // The turn it ended in, such as one the model's API failed, doesn't tell Claude of it.
    { type: 'result', subtype: 'success', is_error: true, result: 'API Error: 500 Fake outage.' },
    result(COMMAND),
  ];

  // When
  // Whether claude has a task left to tell Claude of after each.
  const pending = afterEach(tracker, messages, () => tracker.pending());

  // Then
  assert.deepEqual(pending, [false, true, true, false]);
});

test('one that claude tells Claude of within its turn leaves nothing to tell', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  tracker.read(started(COMMAND, true));
  tracker.read(ended(COMMAND));

  // When
  // Whether claude has a task left to tell Claude of after its echo, and after the turn.
  const pending = afterEach(tracker, [echo(COMMAND), result()], () => tracker.pending());

  // Then
  assert.deepEqual(pending, [false, false]);
});

test('two that end together are told in a turn each', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  tracker.read(started(COMMAND, true));
  tracker.read(started(OTHER_COMMAND, true));
  tracker.read(ended(COMMAND));
  tracker.read(ended(OTHER_COMMAND));
  tracker.read(result());

  // When
  // Whether claude has a task left to tell Claude of after the turn for each.
  const pending = afterEach(tracker, [result(COMMAND), result(OTHER_COMMAND)], () => tracker.pending());

  // Then
  assert.deepEqual(pending, [true, false]);
});

test('a subagent in the foreground, whose result Claude has already, leaves nothing to tell', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  tracker.read(started(SUBAGENT, false));

  // When
  tracker.read(ended(SUBAGENT));

  // Then
  assert.equal(tracker.pending(), false);
});

test('a task that moves to the background as it runs is told once it ends', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  tracker.read(started(SUBAGENT, false));
  tracker.read({ type: 'system', subtype: 'task_updated', task_id: SUBAGENT.id, run_id: SUBAGENT.run, patch: { is_backgrounded: true } });

  // When
  tracker.read(ended(SUBAGENT));

  // Then
  assert.equal(tracker.pending(), true);
});

test('a task a subagent started is told to that subagent, not to Claude', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  tracker.read(started(COMMAND, true));

  // When
  tracker.read(ended(COMMAND, { owned_by_subagent: true }));

  // Then
  assert.equal(tracker.pending(), false);
});

test('clear forgets what was left to tell', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  tracker.read(started(COMMAND, true));
  tracker.read(ended(COMMAND));

  // When
  tracker.clear();

  // Then
  assert.equal(tracker.pending(), false);
});

test('a task runs in the background while claude lists it', () => {
  // Given
  const tracker = new BackgroundTaskTracker();
  const lists = [listed(COMMAND), listed(COMMAND, SUBAGENT), listed(SUBAGENT), listed()];

  // When
  // Whether a task runs before claude lists any, and after each list.
  const running = [tracker.running(), ...afterEach(tracker, lists, () => tracker.running())];

  // Then
  assert.deepEqual(running, [false, true, true, true, false]);
});

test('a command left in the background after the answer leaves something at work until Claude has been told it ended', () => {
  // Given
  const tracker = answeredWhileRunning();
  const atWork = () => tracker.running() || tracker.pending();
  const messages: StreamMessage[] = [
    ...commandEnd(),
    // The turn claude starts by itself tells Claude.
    { type: 'system', subtype: 'init' },
    result(COMMAND),
  ];

  // When
  // Whether something is at work after the answer, and after each message that follows.
  const working = [atWork(), ...afterEach(tracker, messages, atWork)];

  // Then
  assert.deepEqual(working, [true, true, true, true, true, false]);
});

test('a command that ended runs no longer once claude takes it off its list', () => {
  // Given
  const tracker = answeredWhileRunning();

  // When
  for (const message of commandEnd()) tracker.read(message);

  // Then
  assert.equal(tracker.running(), false);
});

test('end forgets the tasks', () => {
  // Given
  const tracker = oneOfTwoEnded();

  // When
  tracker.end();

  // Then
  assert.equal(tracker.running(), false);
});

test('end forgets what was left to tell', () => {
  // Given
  const tracker = oneOfTwoEnded();

  // When
  tracker.end();

  // Then
  assert.equal(tracker.pending(), false);
});

test('a task forgotten is not told once it ends', () => {
  // Given
  const tracker = oneOfTwoEnded();
  tracker.end();

  // When
  tracker.read(ended(OTHER_COMMAND));

  // Then
  assert.equal(tracker.pending(), false);
});
