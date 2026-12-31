// Tests for an attempt at pairing with a remote host (pairingAttempt.main.ts): checking the
// proof of the pairing code against the host key ssh was shown, and how an attempt ends,
// against a real host server in the test's process (see TestHostServer), and programs that end
// as ssh does when it can't log in. npm test runs them. They run no ssh, which would need a
// container to log in to: check.ts, in app/host/scripts/container/ and in
// app/host/scripts/ssh-host/, pairs with one over SSH, as the app does.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import { once } from 'node:events';
import os from 'node:os';
import { test, type TestContext } from 'node:test';
import { PairingCode } from '../../../../../../../host/src/pairing-codes/pairing-code/pairingCode.ts';
import type { PairingRequest } from '../../../../../lib/bridge.ts';
import { TestHostServer } from '../../../../../lib/testHostServer.main.ts';
import { PairingAttempt } from './pairingAttempt.main.ts';
import type { PairingConnection } from './PairingConnection.main.ts';
import { DroppedOutcome } from '../connect-outcome/droppedOutcome.main.ts';
import { RefusedOutcome } from '../connect-outcome/refusedOutcome.main.ts';
import { CodeExpiredOutcome } from '../connect-outcome/codeExpiredOutcome.main.ts';
import { FailedOutcome } from '../connect-outcome/failedOutcome.main.ts';
import { ProvedOutcome } from '../connect-outcome/provedOutcome.main.ts';

const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';
const APP_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAICTQ0nXbWm8Yp5sLr2vK7dJh3uFq9aTz6eGc1iNoB4x floqix-app';
const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb';
const REQUEST: PairingRequest = { kind: 'container', address: 'my-pc', port: 2222, code: CODE };

const NEVER = new AbortController().signal;

// A host server of the test t's own, and a connection to it that was shown hostKey.
async function serverWithConnection(t: TestContext, hostKey = TestHostServer.HOST_KEY) {
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const connection: PairingConnection = { command: await server.connectCommand(), hostKey: () => hostKey, whatItSaid: async () => '' };
  return { server, connection };
}

// A connection by a program that runs script, in Node, in place of ssh, and says said.
async function connectionBy(script: string, said = ''): Promise<PairingConnection> {
  const command = spawn(process.execPath, ['-e', script]);
  await once(command, 'spawn');
  return { command, hostKey: () => null, whatItSaid: async () => said };
}

test('pairs with a host server that proves the code for the host key ssh was shown', async (t) => {
  // Given
  const { server, connection } = await serverWithConnection(t);
  server.pairing.offer(APP_KEY, CODE);

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, REQUEST).run(NEVER);

  // Then
  assert.deepEqual(outcome, new ProvedOutcome(TestHostServer.HOST_KEY, os.userInfo().username));
});

test("refuses a host whose SSH server showed another key than the proof's, as something in between would", async (t) => {
  // Given
  const { server, connection } = await serverWithConnection(t, OTHER_KEY);
  server.pairing.offer(APP_KEY, CODE);

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, REQUEST).run(NEVER);

  // Then
  assert.deepEqual(outcome, new RefusedOutcome());
});

test('is refused by a host server that keeps no code for the app, as one the command has yet to run on', async (t) => {
  // Given
  const { connection } = await serverWithConnection(t);

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, REQUEST).run(NEVER);

  // Then
  assert.deepEqual(outcome, new RefusedOutcome());
});

test('says that the code has expired, once the host server has kept it for longer than it does', async (t) => {
  // Given
  const { server, connection } = await serverWithConnection(t);
  server.pairing.offer(APP_KEY, CODE, Date.now() - 16 * 60 * 1000);

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, REQUEST).run(NEVER);

  // Then
  assert.deepEqual(outcome, new CodeExpiredOutcome());
});

test('fails where it reached the other kind of host', async (t) => {
  // Given
  const { connection } = await serverWithConnection(t);

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, { ...REQUEST, kind: 'ssh-host' }).run(NEVER);

  // Then
  const problem = { what: 'my-pc on port 2222 is a container, not an SSH host.', fix: 'Enter another port, and run the command again, or add this as a container instead.' };
  assert.deepEqual(outcome, new FailedOutcome(problem));
});

test("is refused by an SSH server that hasn't authorized the app's key, which ssh may say only as it ends", async () => {
  // Given
  const connection = await connectionBy('process.exitCode = 255', 'floqix@192.168.1.20: Permission denied (publickey).\r\n');

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, REQUEST).run(NEVER);

  // Then
  assert.deepEqual(outcome, new RefusedOutcome());
});

test('drops with a connection that ends before anything answers', async () => {
  // Given
  const said = 'Connection closed by 192.168.1.20 port 2222';
  const connection = await connectionBy(`console.error('${said}'); process.exitCode = 255`, said);

  // When
  const outcome = await new PairingAttempt(connection, APP_KEY, REQUEST).run(NEVER);

  // Then
  assert.deepEqual(outcome, new DroppedOutcome());
});

test('ends as soon as it is stopped, as dropped', async () => {
  // Given
  // It accepts the connection and says nothing, as something other than an SSH server may.
  const connection = await connectionBy('setInterval(() => {}, 1000)');
  const stopping = new AbortController();
  const running = new PairingAttempt(connection, APP_KEY, REQUEST).run(stopping.signal);

  // When
  stopping.abort();
  const outcome = await running;

  // Then
  assert.deepEqual(outcome, new DroppedOutcome());
});

test('takes a proof made with the code, for its nonce and the key ssh was shown, as the host server makes it', () => {
  // Given
  const proof = crypto.createHmac('sha256', CODE).update(`${NONCE}\n${HOST_KEY}`).digest('hex');

  // When
  const proves = PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY);

  // Then
  assert.equal(proves, true);
});

test("rejects a proof made for another key, with another code, or for another nonce, or that isn't one", () => {
  // Given
  const proofs: unknown[] = [
    PairingCode.proofOf(CODE, NONCE, OTHER_KEY),
    PairingCode.proofOf('ffeeddccbbaa99887766554433221100', NONCE, HOST_KEY),
    PairingCode.proofOf(CODE, 'ffeeddccbbaa99887766554433221100', HOST_KEY),
    '',
    null,
    PairingCode.proofOf(CODE, NONCE, HOST_KEY).slice(1),
  ];

  // When
  const proving = proofs.map((proof) => PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY));

  // Then
  assert.deepEqual(
    proving,
    proofs.map(() => false),
  );
});
