// Tests for how a saved conversation opens again (restoredChats.ts): whether the app was
// closed on Claude's work in it, what the chat says of that, and where the messages that
// waited in its queue go. npm test runs them.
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
  // When
  const chat = RestoredChats.opened(saved([ASKED]), false, false);

  // Then
  assert.equal(chat.cutShort, true);
});

test('a conversation saved with Claude at work, as on work in the background, is cut short once no claude works on it', () => {
  // When
  const chat = RestoredChats.opened(saved([ASKED, ANSWERED], { atWork: true }), false, false);

  // Then
  assert.equal(chat.cutShort, true);
});

test('a conversation Claude still works on, as when the page reloads, is not cut short', () => {
  // When
  const chats = [saved([ASKED]), saved([ASKED, ANSWERED], { atWork: true })].map((chat) => RestoredChats.opened(chat, true, false));

  // Then
  assert.deepEqual(
    chats.map((chat) => chat.cutShort),
    [false, false],
  );
});

test('a conversation saved with Claude done is not cut short', () => {
  // When
  const chat = RestoredChats.opened(saved([ASKED, ANSWERED]), false, false);

  // Then
  assert.equal(chat.cutShort, false);
});

test('a conversation cut short opens with Claude no longer at work', () => {
  // When
  const chat = RestoredChats.opened(saved([ASKED, ANSWERED], { atWork: true }), false, false);

  // Then
  assert.equal(chat.atWork, false);
});

test('the messages that waited go back in the text box when the app reopens, but not when the page reloads and the chat keeps its queue', () => {
  // Given
  const chat = saved([ASKED], { queue: [WAITING] });

  // When
  const inTextBox = [RestoredChats.opened(chat, false, false), RestoredChats.opened(chat, false, true)].map((each) => each.queueInTextBox);

  // Then
  assert.deepEqual(inTextBox, [true, false]);
});

test('no message waiting puts nothing back in the text box', () => {
  // When
  const chat = RestoredChats.opened(saved([ASKED]), false, false);

  // Then
  assert.equal(chat.queueInTextBox, false);
});

test('a conversation cut short says what the app was closed on, as an error, under its last message', () => {
  // Given
  const chats = [
    saved([ASKED], { cutShort: true }),
    saved([ASKED, ANSWERED], { cutShort: true }),
    saved([ASKED, ANSWERED], { cutShort: true, queueInTextBox: true }),
  ];

  // When
  const notes = chats.map((chat) => RestoredChats.messagesOf(chat).at(-1));

  // Then
  assert.deepEqual(notes, [
    { role: 'error', text: 'The app was closed before Claude answered.', restored: true },
    { role: 'error', text: 'The app was closed before Claude had finished.', restored: true },
    { role: 'error', text: "The app was closed before Claude had finished. The messages you'd queued are in the text box.", restored: true },
  ]);
});

test('a conversation that was not cut short opens with its messages alone', () => {
  // When
  const messages = RestoredChats.messagesOf(saved([ASKED, ANSWERED]));

  // Then
  assert.deepEqual(messages, [
    { ...ASKED, restored: true },
    { ...ANSWERED, restored: true },
  ]);
});
