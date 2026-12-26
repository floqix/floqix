import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { WebContents } from 'electron';
import { TestHostClient } from '../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MessageSentEvent } from './messageSentEvent.main.ts';

// What a message says, and where it goes, all but the page it came from and its host.
const MESSAGE = {
  runId: 'run-1',
  tabId: 7,
  content: 'Water the beds',
  permissionMode: 'auto',
  pick: { model: null, effort: null },
  sessionId: null,
  forkFrom: null,
  cwd: '/workspace/garden',
} as const;

test('has the message in its metadata, with the name of its host, and without the page', () => {
  // Given
  const host = new TestHostClient(() => Promise.reject(new Error('Never opened.')));
  // The event only hands the page on, so it needs nothing of one.
  const page = {} as WebContents;
  const event = new MessageSentEvent({ ...MESSAGE, page, host });

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { message: { ...MESSAGE, host: 'build-box' } });
});
