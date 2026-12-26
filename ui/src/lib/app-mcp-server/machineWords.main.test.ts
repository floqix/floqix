// Tests for how the machine a project's sessions run on reads to Claude
// (machineWords.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host, HostStatus } from '../bridge.ts';
import { MachineWords } from './machineWords.main.ts';

// A container on a remote host, one on the local machine, and an SSH host.
const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA' };
const LOCAL_CONTAINER: Host = { id: 2, name: 'localhost', address: 'localhost', reach: 'localhost' };
const SSH_HOST: Host = { id: 3, name: 'gpu-1', address: 'gpu-1', reach: 'dev@gpu-1:2222 ssh-ed25519 AAAA', linux: { user: 'dev', port: 2222 } };

// The app's connection to a host, with a status, which dropped at offlineSince, if it did.
function connection(status: HostStatus, offlineSince?: number) {
  return { status: () => status, offlineSince: () => offlineSince };
}

test('a machine is a container on its host, an SSH host, or the local machine', () => {
  // Given
  const hosts = [undefined, LOCAL_CONTAINER, CONTAINER, SSH_HOST];

  // When
  const words = hosts.map(MachineWords.of);

  // Then
  assert.deepEqual(words, ["the user's local machine", "container on the user's local machine", 'container on build-box', 'SSH host gpu-1']);
});

test('a host the app is connected to is not offline', () => {
  // Given
  const connected = connection('connected');

  // When
  const offline = [CONTAINER, SSH_HOST].map((host) => MachineWords.offline(host, connected));

  // Then
  assert.deepEqual(offline, [undefined, undefined]);
});

test('a host whose connection dropped says how long ago, while the app connects to it again too', () => {
  // Given
  const droppedAt = Date.now() - 35 * 60_000;

  // When
  const offline = (['offline', 'connecting'] as const).map((status) => MachineWords.offline(CONTAINER, connection(status, droppedAt)));

  // Then
  assert.deepEqual(offline, ['went offline 35m ago', 'went offline 35m ago']);
});

test('a host the app has not reached since it started says so', () => {
  // Given
  const never = connection('offline');

  // When
  const offline = MachineWords.offline(SSH_HOST, never);

  // Then
  assert.equal(offline, 'offline since Floqix started');
});

test('an SSH host the app keeps no connection to was never set up, and a container is offline', () => {
  // Given
  const hosts = [SSH_HOST, CONTAINER];

  // When
  const offline = hosts.map((host) => MachineWords.offline(host, undefined));

  // Then
  assert.deepEqual(offline, ['not set up', 'offline']);
});
