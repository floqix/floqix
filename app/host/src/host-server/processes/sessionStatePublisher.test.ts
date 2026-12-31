// Tests for SessionStatePublisher (sessionStatePublisher.ts), on the messages that Claude Code
// 2.1.357 printed for each of these, in the order it printed them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NoRetention } from '../../bus-events/retention/noRetention.ts';
import { SessionStateChangedEvent } from '../../bus-events/sessionStateChangedEvent.ts';
import { RecordingEventBus } from './recordingEventBus.ts';
import { SessionStatePublisher } from './sessionStatePublisher.ts';

// The ID of the session claude works in.
const SESSION = '736bb025-5105-4bd3-ac61-89194f8f11fe';

// A line in which claude says that its session is in the state state.
function stateLine(state: string) {
  const message = { type: 'system', subtype: 'session_state_changed', state, uuid: 'f685adee-a7da-4e5f-9f25-6b62445d86b7', session_id: SESSION, written_at: '2026-12-26T05:55:14.803Z' };
  return `${JSON.stringify(message)}\n`;
}

// A line in which claude lists the commands that run in the background, each by its ID (ids).
function backgroundLine(...ids: string[]) {
  const tasks = ids.map((id) => ({ task_id: id, run_id: `0my409k77-${id}`, task_type: 'local_bash', description: 'Wait', start_time: 1798264520323 }));
  return `${JSON.stringify({ type: 'system', subtype: 'background_tasks_changed', tasks, uuid: '9b30a848-9391-417a-af0e-5d1c4a1a1f0b', session_id: SESSION })}\n`;
}

// A publisher for the claude of the process 'chat', with the bus it publishes on.
function publisherForChat() {
  const eventBus = new RecordingEventBus();
  return { eventBus, publisher: new SessionStatePublisher('chat', eventBus) };
}

// The states published on eventBus, in order, each after the one it changed from.
function changes(eventBus: RecordingEventBus) {
  return eventBus.events.map((event) => (event instanceof SessionStateChangedEvent ? `${event.previousState} → ${event.state}` : event.constructor.name));
}

test('publishes each state the session changes to, as claude says it', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();

  // When
  // A turn in which Claude asked before it wrote a file.
  for (const state of ['running', 'requires_action', 'running', 'idle']) publisher.read(stateLine(state));

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running', 'running → requires_action', 'requires_action → running', 'running → idle']);
});

test('publishes whose state it is, and when it changed', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();

  // When
  publisher.read(stateLine('running'));
  const [event] = eventBus.events;

  // Then
  const expected = { occurredAt: event.occurredAt, retention: new NoRetention(), process: 'chat', sessionId: SESSION, state: 'running', previousState: undefined };
  assert.deepEqual({ ...event }, expected);
});

test("publishes nothing when claude says the state it's in again", () => {
  // Given
  const { eventBus, publisher } = publisherForChat();
  publisher.read(stateLine('running') + stateLine('idle'));

  // When
  publisher.read(stateLine('idle'));

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running', 'running → idle']);
});

test('keeps the session running until Claude has answered for a command that ended in the background', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();

  // When
  // Two commands go on after the turn, and Claude answers as each ends.
  const turn = [stateLine('running'), backgroundLine('first'), backgroundLine('first', 'second'), stateLine('idle')];
  const firstEnds = [backgroundLine('second'), stateLine('running'), stateLine('idle')];
  const secondEnds = [backgroundLine(), stateLine('running'), stateLine('idle')];
  for (const line of [...turn, ...firstEnds, ...secondEnds]) publisher.read(line);

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running', 'running → idle']);
});

test('has the session idle once the last command in the background was stopped', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();
  for (const line of [stateLine('running'), backgroundLine('server'), stateLine('idle')]) publisher.read(line);

  // When
  // claude has nothing to tell Claude, so it only says once more that it's idle.
  publisher.read(backgroundLine() + stateLine('idle'));

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running', 'running → idle']);
});

test('has the session idle while only what Claude Code runs for itself works on', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();
  const ambient = { type: 'system', subtype: 'background_tasks_changed', tasks: [{ task_id: 'own', task_type: 'local_agent', description: 'Tidy up', ambient: true }] };
  publisher.read(`${stateLine('running')}${JSON.stringify(ambient)}\n`);

  // When
  publisher.read(stateLine('idle'));

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running', 'running → idle']);
});

test('reads a state whose line comes in pieces', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();
  const line = stateLine('running');

  // When
  for (const piece of [line.slice(0, 40), line.slice(40, 90), line.slice(90)]) publisher.read(piece);

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running']);
});

test("passes over what isn't claude saying a state it knows", () => {
  // Given
  const { eventBus, publisher } = publisherForChat();
  const lines = [
    // Claude has read a file with such a message in it.
    `${JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: stateLine('running') }] }, session_id: SESSION })}\n`,
    stateLine('hibernating'),
    // Nothing a list of what runs in the background could be.
    `${JSON.stringify({ type: 'system', subtype: 'background_tasks_changed', tasks: [null] })}\n`,
    `${JSON.stringify({ type: 'system', subtype: 'background_tasks_changed' })}\n`,
    'session_state_changed\n',
    '"session_state_changed"\n',
    `${JSON.stringify({ type: 'system', subtype: 'session_state_changed', state: 'running' })}\n`,
  ];

  // When
  for (const line of lines) publisher.read(line);

  // Then
  assert.deepEqual(changes(eventBus), []);
});

test('publishes that claude exited, from the state it was in', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();
  publisher.read(stateLine('running'));

  // When
  publisher.exited();

  // Then
  assert.deepEqual(changes(eventBus), ['undefined → running', 'running → exited']);
});

test('publishes nothing for a claude that never says a state', () => {
  // Given
  const { eventBus, publisher } = publisherForChat();

  // When
  // As claude auth login prints it.
  publisher.read('Opening browser to sign in…\n');
  publisher.exited();

  // Then
  assert.deepEqual(changes(eventBus), []);
});
