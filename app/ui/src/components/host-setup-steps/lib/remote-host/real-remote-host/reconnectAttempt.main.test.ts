// Tests for an attempt at connecting to a host the app has already (reconnectAttempt.main.ts),
// against a real host server in the test's process (see TestHostServer), and programs that end
// as ssh does when it can't log in. npm test runs them.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { SshTarget } from '../../../../../lib/host-target/sshTarget.ts';
import { TestHostServer } from '../../../../../lib/testHostServer.main.ts';
import { ReconnectAttempt } from './reconnectAttempt.main.ts';
import { ScriptedSshClient } from '../../../../../lib/ssh-client/scriptedSshClient.main.ts';
import { DroppedOutcome } from '../connect-outcome/droppedOutcome.main.ts';
import { UnknownHostOutcome } from '../connect-outcome/unknownHostOutcome.main.ts';
import { ConnectedOutcome } from '../connect-outcome/connectedOutcome.main.ts';
import { FailedOutcome } from '../connect-outcome/failedOutcome.main.ts';

const REQUEST: PairingRequest = { kind: 'container', address: 'my-pc', port: 2222, code: '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5' };
const TARGET = new SshTarget('floqix', [{ host: 'my-pc', port: 2222 }], 'ssh-ed25519 AAAA');

// A program that runs script, in Node, in place of ssh.
async function program(script: string) {
  const command = spawn(process.execPath, ['-e', script]);
  await once(command, 'spawn');
  return command;
}

test('connects to a host that still knows the app, as the line the app keeps for it says', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const sshClient = new ScriptedSshClient(() => server.connectCommand());

  // When
  const outcome = await new ReconnectAttempt(sshClient, REQUEST).run(TARGET, new AbortController().signal);

  // Then
  assert.deepEqual({ outcome, asked: sshClient.asked }, { outcome: new ConnectedOutcome(), asked: TARGET });
});

test('says that the host key there is another than the one the app has, as ssh does', async () => {
  // Given
  const sshClient = new ScriptedSshClient(() => program("console.error('@ WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! @'); console.error('Host key verification failed.'); process.exitCode = 255"));

  // When
  const outcome = await new ReconnectAttempt(sshClient, REQUEST).run(TARGET, new AbortController().signal);

  // Then
  assert.deepEqual(outcome, new UnknownHostOutcome());
});

test('ends as soon as it is stopped, as dropped', async () => {
  // Given
  // It accepts the connection and says nothing, as something other than an SSH server may.
  const sshClient = new ScriptedSshClient(() => program('setInterval(() => {}, 1000)'));
  const stopping = new AbortController();
  const running = new ReconnectAttempt(sshClient, REQUEST).run(TARGET, stopping.signal);

  // When
  stopping.abort();
  const outcome = await running;

  // Then
  assert.deepEqual(outcome, new DroppedOutcome());
});

test('says that ssh is missing where there is none', async () => {
  // Given
  const missing = Object.assign(new Error('spawn ssh ENOENT'), { code: 'ENOENT' });
  const sshClient = new ScriptedSshClient(() => Promise.reject(missing));

  // When
  const outcome = await new ReconnectAttempt(sshClient, REQUEST).run(TARGET, new AbortController().signal);

  // Then
  assert.deepEqual(outcome, new FailedOutcome({ what: "ssh isn't installed.", fix: 'Install the OpenSSH client, then try again.' }));
});
