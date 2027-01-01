import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TestHostClient } from '../../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { MockChatPage } from '../../chat-page/mockChatPage.main.ts';
import { MessageSentEvent } from './messageSentEvent.main.ts';

// A message as the page sends it, all but its tab and its host.
const MESSAGE = {
  runId: 'run-1',
  prompt: 'Water the beds',
  permissionMode: 'auto',
  pick: {},
  files: [],
  cwd: '/workspace/garden',
  formerFolders: [],
  sentAt: 1000,
};

test('has its tab and the message in its metadata, with the name of its host', () => {
  // Given
  const host = new TestHostClient(() => Promise.reject(new Error('Never opened.')));
  const event = new MessageSentEvent(new MockChatPage(7), { ...MESSAGE, tabId: 7, hostId: 1 }, host);

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { tabId: 7, message: { ...MESSAGE, host: 'build-box' } });
});
