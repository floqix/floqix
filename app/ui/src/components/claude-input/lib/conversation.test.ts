// Tests for what a chat's conversation becomes as claude's answers come into it
// (conversation.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Answer, AnswerContent, ChatMessage, ForkPoint, ToolStep } from '../../../lib/bridge.ts';
import { Conversation } from './conversation.ts';

const FORK_POINT: ForkPoint = { sessionId: '5d0c4bb3-6a9e-4c1e-9f57-2f1f6c0a7e21', at: 'end-1' };

const READ: ToolStep = { id: 'read', type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: { file_path: 'notes.txt' } };

// The answer with the ID id, which says content, the run's last unless final says not,
// after a second's work.
function answer(id: string, content: AnswerContent, final = true): Answer {
  return { id, startedAt: 1000, at: 2000, final, ...content };
}

// A message you sent, steered into a run as steerId, or that started one.
function sent(text: string, steerId?: string): ChatMessage {
  return { role: 'user', text, at: 500, steerId };
}

test("an answer goes at the end of the conversation, as Claude's reply", () => {
  // Given
  const messages = [sent('Sum up the notes')];

  // When
  const now = Conversation.withAnswer(messages, answer('a', { reply: 'They are about a garden.', forkPoint: FORK_POINT, steps: [READ] }));

  // Then
  const reply = { role: 'claude', text: 'They are about a garden.', workedMs: 1000, at: 2000, answerId: 'a', forkPoint: FORK_POINT, steps: [READ] };
  assert.deepEqual(now, [sent('Sum up the notes'), reply]);
});

test('several answers go in in the order they came, but for one with nothing in it', () => {
  // Given
  const answers = [answer('a', { reply: '' }, false), answer('b', { reply: 'They are about a garden.' }), answer('c', { reply: 'The build finished.' })];

  // When
  const now = Conversation.withAnswers([sent('Sum up the notes')], answers);

  // Then
  assert.deepEqual(
    now.map((message) => message.text),
    ['Sum up the notes', 'They are about a garden.', 'The build finished.'],
  );
});

test('what went wrong, and a turn you stopped, go in as what they are', () => {
  // Given
  const answers = [answer('a', { error: 'API Error: 529 Overloaded' }), answer('b', { stopped: true, forkPoint: FORK_POINT })];

  // When
  const added = answers.map((each) => Conversation.withAnswer([], each));

  // Then
  const expected = [
    [{ role: 'error', text: 'API Error: 529 Overloaded', workedMs: 1000, answerId: 'a', forkPoint: undefined }],
    [{ role: 'stopped', workedMs: 1000, answerId: 'b', forkPoint: FORK_POINT }],
  ];
  assert.deepEqual(added, expected);
});

test("an answer that says Claude isn't signed in keeps that, for the chat to sign it in", () => {
  // Given
  const signedOut = answer('a', { error: "Claude isn't signed in on build-box.", signIn: true, forkPoint: FORK_POINT });

  // When
  const now = Conversation.withAnswer([], signedOut);

  // Then
  const expected = { role: 'error', text: "Claude isn't signed in on build-box.", signIn: true, workedMs: 1000, answerId: 'a', forkPoint: FORK_POINT };
  assert.deepEqual(now, [expected]);
});

test('an answer that comes again goes in once', () => {
  // Given
  const once = Conversation.withAnswer([sent('Go on')], answer('a', { reply: 'Done.' }));

  // When
  const again = Conversation.withAnswer(once, answer('a', { reply: 'Done.' }));

  // Then
  assert.equal(again, once);
});

test('an answer before the run ends goes above the messages steered in that it came before', () => {
  // Given
  const messages = [sent('Fix the build'), sent('Run the tests too', 'steer-1')];
  const early = answer('a', { reply: 'Fixed.', untaken: ['steer-1'] }, false);

  // When
  const now = Conversation.withAnswer(messages, early);

  // Then
  assert.deepEqual(
    now.map((message) => message.text),
    ['Fix the build', 'Fixed.', 'Run the tests too'],
  );
});

test("an empty answer before the run's last is left out, but not a stop, an error or the last", () => {
  // Given
  const answers = [
    answer('a', { reply: ' ' }, false),
    answer('b', { stopped: true }, false),
    answer('c', { error: 'It failed' }, false),
    answer('d', { reply: '' }),
  ];

  // When
  const left = answers.map(Conversation.leavesOut);

  // Then
  assert.deepEqual(left, [true, false, false, false]);
});

test("a message that waits for the session's turn shows at the end of the conversation, as sent", () => {
  // Given
  const messages = Conversation.withAnswer([sent('Sum up the notes')], answer('a', { reply: 'They are about a garden.' }));

  // When
  const shown = Conversation.withWaiting(messages, { text: 'And the dates', files: [], at: 5000 }, 4000);

  // Then
  assert.deepEqual(shown, [...messages, { role: 'user', text: 'And the dates', files: [], at: 5000 }]);
});

test('a message that waited before the chat opened is drawn in place, as the rest of the conversation is', () => {
  // Given
  const openedAt = 6000;

  // When
  const [message] = Conversation.withWaiting([], { text: 'And the dates', at: 5000 }, openedAt);

  // Then
  assert.deepEqual(message, { role: 'user', text: 'And the dates', at: 5000, restored: true });
});
