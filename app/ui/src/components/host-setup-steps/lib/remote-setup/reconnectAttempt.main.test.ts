// Tests for an attempt at connecting to a host the app has already (reconnectAttempt.main.ts),
// against a real host server in the test's process (see TestHostServer), and programs that end
// as ssh does when it can't log in. npm test runs them.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import type { PairingRequest } from '../../../../lib/bridge.ts';
import { TestHostServer } from '../../../../lib/testHostServer.main.ts';
import { ReconnectAttempt } from './reconnectAttempt.main.ts';
import { ScriptedHostReach } from './scriptedHostReach.main.ts';

const REQUEST: PairingRequest = { kind: 'container', address: 'my-pc', port: 2222, code: '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5' };
const LINE = 'floqix@my-pc:2222 ssh-ed25519 AAAA';

// A program that runs script, in Node, in place of ssh.
async function program(script: string) {
  const command = spawn(process.execPath, ['-e', script]);
  await once(command, 'spawn');
  return command;
}

test('connects to a host that still knows the app, by the line the app keeps for it', async (t) => {
  // Given
  const server = await TestHostServer.start();
  t.after(() => server.stop());
  const hostReach = new ScriptedHostReach(() => server.connectCommand());

  // When
  const outcome = await new ReconnectAttempt(hostReach, 'data', REQUEST).run(LINE, new AbortController().signal);

  // Then
  assert.deepEqual({ outcome, asked: hostReach.asked }, { outcome: { kind: 'connected' }, asked: LINE });
});

test('says that the host key there is another than the one the app has, as ssh does', async () => {
  // Given
  const hostReach = new ScriptedHostReach(() => program("console.error('@ WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! @'); console.error('Host key verification failed.'); process.exitCode = 255"));

  // When
  const outcome = await new ReconnectAttempt(hostReach, 'data', REQUEST).run(LINE, new AbortController().signal);

  // Then
  assert.deepEqual(outcome, { kind: 'unknown' });
});

test('ends as soon as it is stopped, as dropped', async () => {
  // Given
  // It accepts the connection and says nothing, as something other than an SSH server may.
  const hostReach = new ScriptedHostReach(() => program('setInterval(() => {}, 1000)'));
  const stopping = new AbortController();
  const running = new ReconnectAttempt(hostReach, 'data', REQUEST).run(LINE, stopping.signal);

  // When
  stopping.abort();
  const outcome = await running;

  // Then
  assert.deepEqual(outcome, { kind: 'dropped' });
});

test('says that ssh is missing where there is none', async () => {
  // Given
  const missing = Object.assign(new Error('spawn ssh ENOENT'), { code: 'ENOENT' });
  const hostReach = new ScriptedHostReach(() => Promise.reject(missing));

  // When
  const outcome = await new ReconnectAttempt(hostReach, 'data', REQUEST).run(LINE, new AbortController().signal);

  // Then
  assert.deepEqual(outcome, { kind: 'failed', problem: { what: "ssh isn't installed.", fix: 'Install the OpenSSH client, then try again.' } });
});

test("tells a host the command puts right, whose key or version isn't the app's any more, from a connection that dropped", () => {
  // Given
  const said = [
    'floqix@192.168.1.20: Permission denied (publickey).',
    "The app speaks version 2 of the container's protocol, and this container speaks 1: update the container.",
    'Connection closed by 192.168.1.20 port 2222',
    "The host server didn't answer.",
  ];

  // When
  const outcomes = said.map((each) => ReconnectAttempt.outcomeOf(new Error(each), REQUEST).kind);

  // Then
  assert.deepEqual(outcomes, ['refused', 'refused', 'dropped', 'dropped']);
});

test('fails where only a newer app, or another address, helps', () => {
  // Given
  const said = ["The app speaks version 1 of the container's protocol, and this container speaks 2: update the app.", "This is an SSH host, not Floqix's container."];

  // When
  const problems = said.map((each) => {
    const outcome = ReconnectAttempt.outcomeOf(new Error(each), REQUEST);
    return outcome.kind === 'failed' ? outcome.problem.what : outcome.kind;
  });

  // Then
  assert.deepEqual(problems, ['The container on my-pc is from a newer version of Floqix.', 'my-pc on port 2222 is an SSH host, not a container.']);
});
