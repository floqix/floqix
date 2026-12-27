import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MessageReceivedEvent } from './messageReceivedEvent.ts';

test('has the message in its metadata as what its line of JSON says', () => {
  // Given
  const message = { type: 'user', message: { role: 'user', content: 'Water the beds' } };
  const event = new MessageReceivedEvent('claude', 3, `${JSON.stringify(message)}\n`);

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { process: 'claude', input: 3, data: message });
});

test("has the message in its metadata as it came when it isn't JSON", () => {
  // Given
  const event = new MessageReceivedEvent('claude', 3, 'Water the beds\n');

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { process: 'claude', input: 3, data: 'Water the beds\n' });
});
