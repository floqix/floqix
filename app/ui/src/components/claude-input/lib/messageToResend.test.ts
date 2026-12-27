// Tests for the message a chat sends again once Claude is signed in on its host
// (messageToResend.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage, ErrorMessage, ForkPoint, SentFile, ToolStep } from '../../../lib/bridge.ts';
import { MessageToResend } from './messageToResend.ts';

const EARLIER: ForkPoint = { sessionId: '5d0c4bb3-6a9e-4c1e-9f57-2f1f6c0a7e21', at: 'end-1' };
const PLAN: SentFile = { name: 'plan.png', size: 10, path: '/files/plan.png' };
const NOTES: SentFile = { name: 'notes.png', size: 20, path: '/files/notes.png' };
const EDIT: ToolStep = { id: 'edit', type: 'tool', tool: 'Edit', kind: 'write', status: 'done', input: { file_path: 'notes.txt' } };

// A message you sent, with fields of its own (more).
function sent(text: string, more: object = {}): ChatMessage {
  return { role: 'user', text, at: 500, ...more };
}

// Claude's reply, which says where the conversation can be forked at it, when there is one
// (forkPoint).
function reply(forkPoint?: ForkPoint): ChatMessage {
  return { role: 'claude', text: 'Done.', at: 600, workedMs: 100, answerId: 'reply', forkPoint };
}

// Claude saying that it isn't signed in, with fields of its own (more).
function signedOut(more: object = {}): ErrorMessage {
  return { role: 'error', text: "Claude isn't signed in on build-box.", signIn: true, workedMs: 100, answerId: 'signed-out', ...more };
}

test("a chat's first message goes again in a new conversation, without what went wrong", () => {
  // Given
  const messages = [sent('Sum up the notes', { runId: 'run-1' }), signedOut()];

  // When
  const message = MessageToResend.in(messages);
  const now = message?.sentAgain('run-2', 'you@example.com');

  // Then
  const expected = [sent('Sum up the notes', { runId: 'run-2', signedIn: { account: 'you@example.com' } })];
  assert.deepEqual(
    { text: message?.text, resumeAt: message?.resumeAt, knowsResumeAt: message?.knowsResumeAt, now },
    { text: 'Sum up the notes', resumeAt: undefined, knowsResumeAt: true, now: expected },
  );
});

test('a later message goes on from the end of the answer before it', () => {
  // Given
  const messages = [sent('Sum up the notes'), reply(EARLIER), sent('Shorter'), signedOut()];

  // When
  const message = MessageToResend.in(messages);

  // Then
  assert.deepEqual(message?.resumeAt, EARLIER);
});

test("it doesn't know where to go on from when the answer before it doesn't say", () => {
  // Given
  const messages = [sent('/context'), reply(), sent('Shorter'), signedOut()];

  // When
  const message = MessageToResend.in(messages);

  // Then
  assert.deepEqual({ text: message?.text, knowsResumeAt: message?.knowsResumeAt }, { text: 'Shorter', knowsResumeAt: false });
});

test('messages steered in before Claude started go with it as one, and each stays where it was', () => {
  // Given
  const first = sent('Sum up the notes', { files: [PLAN], runId: 'run-1' });
  const filesOnly = sent('', { files: [NOTES], steerId: 'steer-1' });
  const second = sent('In French', { steerId: 'steer-2' });

  // When
  const message = MessageToResend.in([first, filesOnly, second, signedOut()]);
  const now = message?.sentAgain('run-2', undefined);

  // Then
  const expected = [{ ...first, runId: 'run-2' }, filesOnly, { ...second, signedIn: {} }];
  assert.deepEqual({ text: message?.text, files: message?.files, now }, { text: 'Sum up the notes\n\nIn French', files: [PLAN, NOTES], now: expected });
});

test('says whether it came with the conversation as the chat opened', () => {
  // Given
  const conversations = [
    [sent('Go on'), signedOut()],
    [sent('Go on', { restored: true }), signedOut({ restored: true })],
  ];

  // When
  const restored = conversations.map((messages) => MessageToResend.in(messages)?.restored);

  // Then
  assert.deepEqual(restored, [false, true]);
});

test("there's none unless the conversation ends with your message, untouched, as Claude isn't signed in", () => {
  // Given
  const conversations = [
    [],
    [sent('Go on')],
    [sent('Go on'), reply(EARLIER)],
    [sent('Go on'), { ...signedOut(), signIn: undefined }],
    [sent('Go on'), signedOut(), sent('Again')],
    // A turn Claude started by itself.
    [sent('Go on'), reply(EARLIER), signedOut()],
    // One it was signed out in the middle of.
    [sent('Go on'), signedOut({ steps: [EDIT] })],
  ] as ChatMessage[][];

  // When
  const found = conversations.map((messages) => MessageToResend.in(messages) !== undefined);

  // Then
  assert.deepEqual(found, [false, false, false, false, false, false, false]);
});
