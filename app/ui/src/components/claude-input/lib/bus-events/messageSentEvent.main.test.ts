import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { WebContents } from 'electron';
import { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../../../../lib/hostProcessNames.main.ts';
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
  const host = new HostConnection({ id: 1, name: 'server-1', address: 'server-1' }, () => Promise.reject(new Error('It has none.')), new HostProcessNames('0123abcd'));
  // The event only hands the page on, so it needs nothing of one.
  const page = {} as WebContents;
  const event = new MessageSentEvent({ ...MESSAGE, page, host });

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { message: { ...MESSAGE, host: 'server-1' } });
});
