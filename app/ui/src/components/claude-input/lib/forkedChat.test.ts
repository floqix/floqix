// Tests for the conversation a fork starts from (forkedChat.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage } from '../../../lib/bridge.ts';
import { ForkedChat } from './forkedChat.ts';

const FORK_POINT = { sessionId: 'session', at: 'entry' };
const ASKED: ChatMessage = { role: 'user', text: 'Fix it', at: 1000 };
const REPLY: ChatMessage = { role: 'claude', text: 'Fixed', at: 2000, workedMs: 1000, answerId: 'answer', forkPoint: FORK_POINT };
const CONTEXT = { used: 10, window: 100 };

test('a fork at the last reply takes the context reading and the skills', () => {
  // Given
  const messages = [ASKED, REPLY];

  // When
  const forked = ForkedChat.at(messages, 1, { context: CONTEXT, skills: ['review'] });

  // Then
  const expected = { messages: [ASKED, REPLY], sessionId: null, forkFrom: FORK_POINT, context: CONTEXT, skills: ['review'] };
  assert.deepEqual(forked, expected);
});

test('a fork at an earlier reply leaves out what came after it, and the context reading', () => {
  // Given
  const messages = [ASKED, REPLY, ASKED, REPLY];

  // When
  const forked = ForkedChat.at(messages, 1, { context: CONTEXT, skills: [] });

  // Then
  assert.deepEqual(forked, { messages: [ASKED, REPLY], sessionId: null, forkFrom: FORK_POINT, context: undefined });
});

test("a message with no point to fork from can't be forked at", () => {
  // Given
  const messages = [ASKED, REPLY];

  // When
  const forked = ForkedChat.at(messages, 0, { context: CONTEXT, skills: [] });

  // Then
  assert.equal(forked, undefined);
});
