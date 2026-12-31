// Tests for the message that goes to Claude next in a chat (nextMessages.ts): which one it is,
// how the conversation shows it, and which of claude's sessions it goes on in. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage, ErrorMessage } from '../../../../lib/bridge.ts';
import { MessageQueue } from '../message-queue/messageQueue.ts';
import { MessageToResend } from '../messageToResend.ts';
import { SessionToResume } from '../sessionToResume.ts';
import type { NextMessageSources } from './NextMessageSources.ts';
import { NextMessages } from './nextMessages.ts';

const PICKS = { permissionMode: 'default', pick: { model: 'sonnet' } };
const QUEUED = { id: 'queued', text: 'How are the beds?', files: [], ...PICKS };
const TASK = { taskPrompt: 'Pick up T-1.', taskRun: { id: 'task', sentAt: 200, ...PICKS } };
const BEFORE = { sessionId: 'before', at: 'reply' };

// A conversation whose last message Claude couldn't start on, as it wasn't signed in.
const NOT_SIGNED_IN: ErrorMessage = { role: 'error', text: "Claude isn't signed in on build-box.", signIn: true };
const SIGNED_OUT: ChatMessage[] = [
  { role: 'claude', text: 'Hello.', forkPoint: BEFORE },
  { role: 'user', text: 'Water the beds.', at: 100, files: [], runId: 'first' },
  NOT_SIGNED_IN,
];
const RESENT = { messageToResend: MessageToResend.in(SIGNED_OUT), resent: { id: 'again', sentAt: 300, account: 'you@example.com', ...PICKS } };

// What the next message is picked from, in a chat where Claude doesn't work, with some changed.
function sources(changes: Partial<NextMessageSources> = {}): NextMessageSources {
  return { working: false, hasBackgroundWork: false, queue: new MessageQueue(), ...changes };
}

test('the first message of the queue goes next once it is in line', () => {
  // Given
  const queue = new MessageQueue([{ ...QUEUED, sentAt: 100 }, { ...QUEUED, id: 'later' }]);

  // When
  const next = NextMessages.of(sources({ queue }));

  // Then
  assert.deepEqual({ ...next }, { ...QUEUED, sentAt: 100, picksUpTask: false, goesAgain: false });
});

test('nothing goes next while nothing is in line', () => {
  // Given
  const queue = new MessageQueue([QUEUED]);

  // When
  const next = NextMessages.of(sources({ queue }));

  // Then
  assert.equal(next, undefined);
});

test('nothing goes next while Claude works', () => {
  // Given
  const queue = new MessageQueue([{ ...QUEUED, sentAt: 100 }]);

  // When
  const next = NextMessages.of(sources({ working: true, queue, ...TASK }));

  // Then
  assert.equal(next, undefined);
});

test('the message that asks Claude to pick up the task goes next once it is in line', () => {
  // Given
  const files = [{ name: 'beds.png', size: 10, path: '/tmp/beds.png' }];

  // When
  const next = NextMessages.of(sources({ ...TASK, taskImages: files }));

  // Then
  assert.deepEqual({ ...next }, { ...TASK.taskRun, text: 'Pick up T-1.', files, picksUpTask: true, goesAgain: false });
});

test('a task that is no longer there to pick up goes no more', () => {
  // Given
  const { taskRun } = TASK;

  // When
  const next = NextMessages.of(sources({ taskRun }));

  // Then
  assert.equal(next, undefined);
});

test('a message that waits shows at the end of the conversation, drawn in place when you sent it before the chat opened', () => {
  // Given
  const next = NextMessages.of(sources({ queue: new MessageQueue([{ ...QUEUED, sentAt: 100 }]) }));

  // When
  const shown = [50, 150].map((openedAt) => next?.shownIn([], openedAt));

  // Then
  const message = { role: 'user', text: QUEUED.text, files: [], at: 100 };
  assert.deepEqual(shown, [[message], [{ ...message, restored: true }]]);
});

test("a message is in the conversation with its run's ID once Claude has begun on it", () => {
  // Given
  const next = NextMessages.of(sources({ queue: new MessageQueue([{ ...QUEUED, sentAt: 100 }]) }));

  // When
  const messages = next?.begunIn([]);

  // Then
  assert.deepEqual(messages, [{ role: 'user', text: QUEUED.text, files: [], at: 100, runId: 'queued' }]);
});

test("a message goes on in the chat's session", () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: 'now' });
  const next = NextMessages.of(sources({ queue: new MessageQueue([{ ...QUEUED, sentAt: 100 }]) }));

  // When
  const asked = next?.sessionToAsk(session);

  // Then
  assert.deepEqual(asked, { sessionId: 'now' });
});

test("what goes again takes the place of the answer that said Claude wasn't signed in", () => {
  // Given
  const next = NextMessages.of(sources(RESENT));

  // When
  const messages = next?.begunIn(SIGNED_OUT);

  // Then
  const again = { ...SIGNED_OUT[1], runId: 'again', signedIn: { account: 'you@example.com' } };
  assert.deepEqual(messages, [SIGNED_OUT[0], again]);
});

test("what goes again goes on from claude's session as it was before it", () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: 'now' });
  const next = NextMessages.of(sources(RESENT));

  // When
  const asked = next?.sessionToAsk(session);

  // Then
  assert.deepEqual(asked, { forkFrom: BEFORE });
});

test('once Claude has begun on what goes again, the chat goes on from there too', () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: 'now' });
  const next = NextMessages.of(sources(RESENT));

  // When
  next?.beginIn(session);

  // Then
  assert.deepEqual(session.saved(), { forkFrom: BEFORE });
});

test("what goes again goes on in the chat's session while something works on in the background there", () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: 'now' });
  const next = NextMessages.of(sources({ ...RESENT, hasBackgroundWork: true }));

  // When
  const asked = next?.sessionToAsk(session);

  // Then
  assert.deepEqual(asked, { sessionId: 'now' });
});
