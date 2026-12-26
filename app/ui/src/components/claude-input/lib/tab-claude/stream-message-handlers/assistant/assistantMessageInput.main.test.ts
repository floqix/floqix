// Tests for reading who wrote a message, Claude or claude in its place
// (assistantMessageInput.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { StreamMessage } from '../../../interfaces/StreamMessage.main.ts';
import { StreamMessageInput } from '../streamMessageInput.main.ts';
import { AssistantMessageInput } from './assistantMessageInput.main.ts';

// What's read of message, as claude printed it.
function read(message: StreamMessage) {
  const { byClaude, error } = new AssistantMessageInput(new StreamMessageInput(message));
  return { byClaude, error };
}

test('a message that a model wrote is by Claude', () => {
  // Given
  const message: StreamMessage = { type: 'assistant', message: { model: 'claude-opus-5-6', content: [{ type: 'text', text: 'Hello' }] } };

  // When
  const input = read(message);

  // Then
  assert.deepEqual(input, { byClaude: true, error: undefined });
});

test("a message that claude wrote as a request failed isn't by Claude, and has the error", () => {
  // Given
  const text = 'Failed to authenticate. API Error: 401 Invalid authentication credentials';
  const message: StreamMessage = { type: 'assistant', error: 'authentication_failed', message: { model: '<synthetic>', content: [{ type: 'text', text }] } };

  // When
  const input = read(message);

  // Then
  assert.deepEqual(input, { byClaude: false, error: 'authentication_failed' });
});

test("a message that claude wrote for another reason isn't by Claude, and has no error", () => {
  // Given
  const message: StreamMessage = { type: 'assistant', message: { model: '<synthetic>', content: [{ type: 'text', text: 'No response requested.' }] } };

  // When
  const input = read(message);

  // Then
  assert.deepEqual(input, { byClaude: false, error: undefined });
});
