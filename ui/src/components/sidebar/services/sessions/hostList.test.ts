// Tests for which of the app's hosts is the one that New project adds again (hostList.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host } from '../../../../lib/bridge.ts';
import { HostList } from './hostList.ts';

// An SSH host at the address build-box that the app reaches on port, whose ID is id.
function sshHost(id: number, port: number): Host {
  return { id, name: 'build-box', address: 'build-box', reach: `floqix@build-box:${port} ssh-ed25519 AAAA`, linux: { user: 'dev', port } };
}

test('an SSH host added again at its address and port is the one the app has, and one on another port is new', () => {
  // Given
  const hosts = [sshHost(1, 2222)];

  // When
  const known = [2222, 2223].map((port) => HostList.known(hosts, sshHost(0, port))?.id);

  // Then
  assert.deepEqual(known, [1, undefined]);
});

test("an SSH host that the app still reaches through the host's own SSH server is the one at its address, whatever the port", () => {
  // Given
  const hosts = [sshHost(1, 22)];

  // When
  const known = HostList.known(hosts, sshHost(0, 2222));

  // Then
  assert.equal(known?.id, 1);
});

test("a container and an SSH host at the same address aren't the same host", () => {
  // Given
  const container: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA' };

  // When
  const known = [HostList.known([container], sshHost(0, 2222)), HostList.known([sshHost(2, 2222)], container)];

  // Then
  assert.deepEqual(known, [undefined, undefined]);
});
