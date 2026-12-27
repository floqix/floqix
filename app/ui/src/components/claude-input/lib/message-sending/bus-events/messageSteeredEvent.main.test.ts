import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MessageSteeredEvent } from './messageSteeredEvent.main.ts';

test('has the message and its run in its metadata, without what waits for it to join the run', () => {
  // Given
  const event = new MessageSteeredEvent('run-1', 'message-2', 'The tomatoes too');

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { runId: 'run-1', messageId: 'message-2', content: 'The tomatoes too' });
});
