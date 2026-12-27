import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TestHostClient } from '../../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MessageSentEvent } from './messageSentEvent.main.ts';

// What a message says, and where it goes, all but its host.
const MESSAGE = {
  runId: 'run-1',
  content: 'Water the beds',
  permissionMode: 'auto',
  pick: { model: null, effort: null },
  sessionId: null,
  forkFrom: null,
  cwd: '/workspace/garden',
} as const;

test('has the message in its metadata, with the name of its host', () => {
  // Given
  const host = new TestHostClient(() => Promise.reject(new Error('Never opened.')));
  const event = new MessageSentEvent({ ...MESSAGE, host });

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { message: { ...MESSAGE, host: 'build-box' } });
});
