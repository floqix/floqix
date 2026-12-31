// Tests for the runs of the chats' claudes (chatRuns.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { Chat } from '../../../../lib/bridge.ts';
import { MockChatPage } from '../chat-page/mockChatPage.main.ts';
import { ChatRuns } from './chatRuns.main.ts';

// The page of the chat of the tab with the ID 1, which has a run with the ID run-1, and the page
// of the tab with the ID 2, which has run-2. Neither has any once the test t is done.
function twoChats(t: TestContext) {
  const [first, second] = [new MockChatPage(1), new MockChatPage(2)];
  t.after(() => [1, 2].forEach((tabId) => ChatRuns.forgetTab(tabId)));
  return { first, second, run: ChatRuns.start(first, 'run-1'), other: ChatRuns.start(second, 'run-2') };
}

test('a chat is at work until its run has had its last answer', (t) => {
  // Given
  const { run } = twoChats(t);

  // When
  run.end({ reply: 'Done.' });

  // Then
  assert.deepEqual([1, 2].map((tabId) => ChatRuns.atWork(tabId)), [false, true]);
});

test('claude waits on you in a chat while a request of its run does', (t) => {
  // Given
  const { run } = twoChats(t);

  // When
  run.showPermissions([{ id: 'r1', tool: 'Bash', question: 'Do you want to run this command?' }]);

  // Then
  assert.deepEqual([1, 2].map((tabId) => ChatRuns.asking(tabId)), [true, false]);
});

test('a listener hears of each chat whose runs change: as one starts, asks you something, ends, and is forgotten', (t) => {
  // Given
  const heard: number[] = [];
  ChatRuns.onChange((tabId) => heard.push(tabId));
  const { run, other } = twoChats(t);
  const started = [...heard];

  // When
  run.showPermissions([{ id: 'r1', tool: 'Bash', question: 'Do you want to run this command?' }]);
  other.end({ reply: 'Done.' });
  ChatRuns.forgetTab(1);

  // Then
  assert.deepEqual([started, heard.slice(started.length)], [[1, 2], [1, 2, 1]]);
});

test('what has been said takes in the answers that the page has still to save', (t) => {
  // Given
  const { run } = twoChats(t);
  run.end({ reply: 'Done.' });

  // When
  const { messages } = ChatRuns.conversationNow(1, [{ role: 'user', text: 'Tidy up.', at: 1000 }]);

  // Then
  assert.deepEqual(messages.map((message) => ('text' in message ? message.text : message.role)), ['Tidy up.', 'Done.']);
});

test('a run is forgotten once its conversation has been saved with its last answer', (t) => {
  // Given
  const { run } = twoChats(t);
  run.end({ reply: 'Done.' });
  // Only the messages of a saved conversation matter here.
  const chat = { messages: [{ role: 'claude', text: 'Done.', at: 1000, answerId: 'run-1:0' }] } as Partial<Chat> as Chat;

  // When
  ChatRuns.forgetSaved(1, chat);

  // Then
  assert.deepEqual(ChatRuns.tabIds(), [2]);
});

test("deleting a tab forgets its runs, and no other tab's", (t) => {
  // Given
  twoChats(t);

  // When
  ChatRuns.forgetTab(1);

  // Then
  assert.deepEqual({ first: ChatRuns.get('run-1'), kept: ChatRuns.tabIds() }, { first: undefined, kept: [2] });
});

test('a chat that starts over is told of its own runs', (t) => {
  // Given
  twoChats(t);
  const page = new MockChatPage(1);

  // When
  ChatRuns.replay(page);

  // Then
  assert.deepEqual(page.events.map((event) => ('runId' in event ? event.runId : event.type)), ['run-1']);
});
