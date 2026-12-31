// Tests for a message as claude gets it (sentMessage.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { AskRequest } from '../../../../lib/bridge.ts';
import { TestHostClient } from '../../../../lib/host-clients/host-client/testHostClient.main.ts';
import { SentMessage } from './sentMessage.main.ts';

// A message as the page sends it, in a session that works in a folder on the local machine.
const REQUEST: AskRequest = {
  runId: 'run-1',
  tabId: 7,
  prompt: 'Water the beds',
  permissionMode: 'auto',
  pick: { model: 'opus' },
  files: [],
  cwd: os.tmpdir(),
  formerFolders: [],
  sentAt: 1000,
};

// Where a fork's first message starts its session from.
const FORK_POINT = { sessionId: 'session-1', at: 'message-4' };

function host() {
  return new TestHostClient(() => Promise.reject(new Error('Never opened.')));
}

test('a message goes in the session, the folder and the permission mode it was sent in, with the model picked', async () => {
  // Given
  const request = { ...REQUEST, sessionId: 'session-1' };

  // When
  const message = await SentMessage.from(request);

  // Then
  const expected = {
    runId: 'run-1',
    content: 'Water the beds',
    permissionMode: 'auto',
    pick: { model: 'opus' },
    sessionId: 'session-1',
    forkFrom: undefined,
    cwd: os.tmpdir(),
    host: undefined,
  };
  assert.deepEqual({ ...message }, expected);
});

test("a fork's first message tells its Claude which folder it works in", async () => {
  // Given
  const request = { ...REQUEST, forkFrom: FORK_POINT, formerFolders: [path.resolve('garden')] };

  // When
  const { content } = await SentMessage.from(request);

  // Then
  assert.match(JSON.stringify(content), /forked from another session/);
});

test("a fork's later messages go as they are", async () => {
  // Given
  const request = { ...REQUEST, sessionId: 'session-2', formerFolders: [path.resolve('garden')] };

  // When
  const { content } = await SentMessage.from(request);

  // Then
  assert.equal(content, 'Water the beds');
});

test("a message in a permission mode that the app doesn't know can't go", async () => {
  // Given
  const request = { ...REQUEST, permissionMode: 'reckless' };

  // When
  const making = SentMessage.from(request);

  // Then
  await assert.rejects(making, /doesn't know the permission mode "reckless"/);
});

test("a message in a session whose folder is gone can't go", async () => {
  // Given
  const request = { ...REQUEST, cwd: path.join(os.tmpdir(), 'floqix-test-gone') };

  // When
  const making = SentMessage.from(request);

  // Then
  await assert.rejects(making, /isn't there any more/);
});

test('a message to a session on a host goes in its folder there, which the host server checks', async () => {
  // Given
  const request = { ...REQUEST, cwd: '/workspace/garden', hostId: 1 };

  // When
  const { cwd } = await SentMessage.from(request, host());

  // Then
  assert.equal(cwd, '/workspace/garden');
});

test("a message to a session on a host can't go without its folder there", async () => {
  // Given
  const request = { ...REQUEST, cwd: undefined, hostId: 1 };

  // When
  const making = SentMessage.from(request, host());

  // Then
  await assert.rejects(making, /couldn't tell which folder on build-box/);
});
