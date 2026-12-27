// Tests of the null that stands for nothing picked in a saved conversation's file
// (noPickNulls.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Chat } from '../../lib/bridge.ts';
import { NoPickNulls } from './noPickNulls.main.ts';

// 1.8.0 refuses to send a queued message whose pick leaves out the model or the effort level.
test("the file has null for what each queued message leaves to Claude Code's settings, as 1.8.0 needs", () => {
  // Given
  const chat: Chat = {
    messages: [],
    queue: [
      { id: 'message-1', text: 'Water the tomatoes', files: [], permissionMode: 'auto', pick: {} },
      { id: 'message-2', text: 'Prune the roses', files: [], permissionMode: 'auto', pick: { model: 'opus' } },
      { id: 'message-3', text: 'Rake the leaves', files: [], permissionMode: 'auto', pick: { model: 'opus', effort: 'high' } },
    ],
  };

  // When
  const inFile = NoPickNulls.putBack(chat);

  // Then
  const picks = inFile.queue?.map((message) => message.pick);
  assert.deepEqual(picks, [
    { model: null, effort: null },
    { model: 'opus', effort: null },
    { model: 'opus', effort: 'high' },
  ]);
});

test('the rest of a conversation is in the file as it is, as is a message queued without a pick', () => {
  // Given
  const chat: Chat = {
    messages: [],
    sessionId: 'session-1',
    queue: [{ id: 'message-1', text: 'Water the tomatoes', files: [], permissionMode: 'auto', released: true, sentAt: 1000 }],
  };

  // When
  const inFile = JSON.parse(JSON.stringify(NoPickNulls.putBack(chat)));

  // Then
  assert.deepEqual(inFile, chat);
});

test('a conversation that never had a queue is in the file without one', () => {
  // Given
  const chat: Chat = { messages: [], sessionId: 'session-1' };

  // When
  const inFile = JSON.parse(JSON.stringify(NoPickNulls.putBack(chat)));

  // Then
  assert.deepEqual(inFile, chat);
});
