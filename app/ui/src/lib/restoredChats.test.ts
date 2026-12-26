// Tests for how a saved conversation opens again (restoredChats.ts): whether the app was
// closed on Claude's work in it, and what the chat says of that. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage } from './bridge.ts';
import type { QueuedMessage } from './interfaces/QueuedMessage.ts';
import type { SavedChat } from './interfaces/SavedChat.ts';
import { RestoredChats } from './restoredChats.ts';

// A message you sent, and Claude's answer to it.
const ASKED: ChatMessage = { role: 'user', text: 'Run the tests in the background', at: 1_000 };
const ANSWERED: ChatMessage = { role: 'claude', text: 'They run in the background.', workedMs: 2_000, at: 3_000, answerId: 'run-1:1' };

// A message that waited its turn in the queue.
const WAITING: QueuedMessage = { id: 'q1', text: 'Then commit', files: [], permissionMode: 'auto' };

// A conversation saved with messages (messages), and the rest as given (rest).
function saved(messages: ChatMessage[], rest: Partial<SavedChat> = {}): SavedChat {
  return { messages, sessionId: 'session-1', ...rest };
}

test('a conversation that ends with a message you sent is cut short once no claude works on it', () => {
  // Given
  const conversation = saved([ASKED]);

  // When
  const chat = RestoredChats.opened(conversation, false);

  // Then
  assert.equal(chat.cutShort, true);
});

test('a conversation saved with Claude at work, as on work in the background, is cut short once no claude works on it', () => {
  // Given
  const conversation = saved([ASKED, ANSWERED], { atWork: true });

  // When
  const chat = RestoredChats.opened(conversation, false);

  // Then
  assert.equal(chat.cutShort, true);
});

test('a conversation Claude still works on, as when the page reloads, is not cut short', () => {
  // Given
  const conversations = [saved([ASKED]), saved([ASKED, ANSWERED], { atWork: true })];

  // When
  const chats = conversations.map((conversation) => RestoredChats.opened(conversation, true));

  // Then
  assert.deepEqual(
    chats.map((chat) => chat.cutShort),
    [false, false],
  );
});

test('a conversation saved with Claude done is not cut short', () => {
  // Given
  const conversation = saved([ASKED, ANSWERED]);

  // When
  const chat = RestoredChats.opened(conversation, false);

  // Then
  assert.equal(chat.cutShort, false);
});

test('a conversation cut short opens with Claude no longer at work', () => {
  // Given
  const conversation = saved([ASKED, ANSWERED], { atWork: true });

  // When
  const chat = RestoredChats.opened(conversation, false);

  // Then
  assert.equal(chat.atWork, false);
});

test('a conversation cut short opens with the message that waited for its turn to run back in the queue', () => {
  // Given
  const later: QueuedMessage = { ...WAITING, id: 'q2', text: 'Then push' };
  const chat = saved([ASKED, ANSWERED], { atWork: true, queue: [{ ...WAITING, sentAt: 4_000 }, later] });

  // When
  const { queue } = RestoredChats.opened(chat, false);

  // Then
  assert.deepEqual(queue, [WAITING, later]);
});

test('a conversation closed while its next message waited for its turn to run opens with it still waiting', () => {
  // Given
  const waiting: QueuedMessage = { ...WAITING, sentAt: 4_000 };

  // When
  const { queue } = RestoredChats.opened(saved([ASKED, ANSWERED], { queue: [waiting] }), false);

  // Then
  assert.deepEqual(queue, [waiting]);
});

test('a conversation cut short says what the app was closed on, as an error, under its last message', () => {
  // Given
  const chats = [
    saved([ASKED], { cutShort: true }),
    saved([ASKED, ANSWERED], { cutShort: true }),
    saved([ASKED, ANSWERED], { cutShort: true, queue: [WAITING] }),
  ];

  // When
  const notes = chats.map((chat) => RestoredChats.messagesOf(chat).at(-1));

  // Then
  assert.deepEqual(notes, [
    { role: 'error', text: 'The app was closed before Claude answered.', restored: true },
    { role: 'error', text: 'The app was closed before Claude had finished.', restored: true },
    { role: 'error', text: "The app was closed before Claude had finished. The messages you'd queued will go once Claude has answered your next message.", restored: true },
  ]);
});

test('a conversation that was not cut short opens with its messages alone', () => {
  // Given
  const conversation = saved([ASKED, ANSWERED]);

  // When
  const messages = RestoredChats.messagesOf(conversation);

  // Then
  assert.deepEqual(messages, [
    { ...ASKED, restored: true },
    { ...ANSWERED, restored: true },
  ]);
});
