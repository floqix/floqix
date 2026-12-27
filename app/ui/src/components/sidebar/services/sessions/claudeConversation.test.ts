// Tests for whether a chat has a conversation with Claude (claudeConversation.ts), which
// keeps its tab in the folder it began in. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Chat } from '../../../../lib/bridge.ts';
import { ClaudeConversation } from './claudeConversation.ts';

test('a chat Claude has answered in has a conversation', () => {
  // Given
  const chat: Chat = { messages: [{ role: 'user', text: 'Water the beds' }, { role: 'claude', text: 'The beds are watered.' }], sessionId: 'session-1' };

  // When
  const hasOne = ClaudeConversation.isIn(chat);

  // Then
  assert.equal(hasOne, true);
});

test("a fork has the conversation it's forked from before its first message", () => {
  // Given
  const chat: Chat = { messages: [{ role: 'user', text: 'Water the beds' }, { role: 'claude', text: 'The beds are watered.' }], forkFrom: { sessionId: 'session-1', at: 'answer-1' } };

  // When
  const hasOne = ClaudeConversation.isIn(chat);

  // Then
  assert.equal(hasOne, true);
});

test('a chat has a conversation while Claude works on its first message', () => {
  // Given
  const chat: Chat = { messages: [{ role: 'user', text: 'Water the beds' }], atWork: true };

  // When
  const hasOne = ClaudeConversation.isIn(chat);

  // Then
  assert.equal(hasOne, true);
});

test('a chat has none while its first message waits its turn', () => {
  // Given
  const chat: Chat = { messages: [], queue: [{ id: 'message-1', text: 'Water the beds', permissionMode: 'manual', files: [], sentAt: 1 }] };

  // When
  const hasOne = ClaudeConversation.isIn(chat);

  // Then
  assert.equal(hasOne, false);
});

test("a chat has none once Claude couldn't start on its first message", () => {
  // Given
  const chat: Chat = { messages: [{ role: 'user', text: 'Water the beds' }, { role: 'error', text: "The project's folder isn't there any more: /home/claude/garden" }] };

  // When
  const hasOne = ClaudeConversation.isIn(chat);

  // Then
  assert.equal(hasOne, false);
});

test("a chat that hasn't been saved has none", () => {
  // Given
  const chats = new Map<number, Chat>();

  // When
  const hasOne = ClaudeConversation.isIn(chats.get(1));

  // Then
  assert.equal(hasOne, false);
});
