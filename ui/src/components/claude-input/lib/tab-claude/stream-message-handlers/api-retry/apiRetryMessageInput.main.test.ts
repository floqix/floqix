// Tests for reading why claude is to send a request again (apiRetryMessageInput.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { StreamMessage } from '../../../interfaces/StreamMessage.main.ts';
import { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ApiRetryMessageInput } from './apiRetryMessageInput.main.ts';

// What's read of message, as claude printed it.
function read(message: StreamMessage) {
  const { answered, error, attempt } = new ApiRetryMessageInput(new StreamMessageInput(message));
  return { answered, error, attempt };
}

test('a request that the API answered with an error has the error, and which retry of it this is', () => {
  // Given
  const message: StreamMessage = { type: 'system', subtype: 'api_retry', attempt: 2, error_status: 401, error: 'authentication_failed' };

  // When
  const input = read(message);

  // Then
  assert.deepEqual(input, { answered: true, error: 'authentication_failed', attempt: 2 });
});

test("a request that nothing came back for wasn't answered", () => {
  // Given
  const message: StreamMessage = { type: 'system', subtype: 'api_retry', attempt: 1, error_status: null, error: 'unknown' };

  // When
  const input = read(message);

  // Then
  assert.deepEqual(input, { answered: false, error: 'unknown', attempt: 1 });
});

test('a retry that claude says nothing of is taken as the first, of a request that nothing came back for', () => {
  // Given
  const message: StreamMessage = { type: 'system', subtype: 'api_retry' };

  // When
  const input = read(message);

  // Then
  assert.deepEqual(input, { answered: false, error: undefined, attempt: 1 });
});
