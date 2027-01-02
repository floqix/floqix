// Tests for which of the app's hosts is the one that New project adds again, and for one that
// Reconnect has found (hostList.ts). npm test runs them.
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

test('a host named by its address takes the one it was reconnected at, and one with another name keeps it', () => {
  // Given
  const hosts = [sshHost(1, 2222), { ...sshHost(2, 2222), name: 'Builder' }];
  const given = { address: '10.0.4.12', reach: 'floqix@10.0.4.12:2200 ssh-ed25519 BBBB', linux: { user: 'dev', port: 2200 } };

  // When
  const reconnected = hosts.map((host) => HostList.reconnected(host, given));

  // Then
  assert.deepEqual(reconnected, [
    { id: 1, name: '10.0.4.12', ...given },
    { id: 2, name: 'Builder', ...given },
  ]);
});

test('a container keeps the folder mounted in it, unless it was reconnected with another, or with none', () => {
  // Given
  const container: Host = { id: 1, name: 'localhost', address: 'localhost', reach: 'localhost', mount: '/srv/data' };
  const mounts = [{}, { mount: '/srv/code' }, { mount: '' }];

  // When
  const reconnected = mounts.map((mount) => HostList.reconnected(container, { address: 'localhost', reach: 'localhost', ...mount }));

  // Then
  const { mount: _, ...bare } = container;
  assert.deepEqual(reconnected, [container, { ...bare, mount: '/srv/code' }, bare]);
});

test("a container and an SSH host at the same address aren't the same host", () => {
  // Given
  const container: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA' };

  // When
  const known = [HostList.known([container], sshHost(0, 2222)), HostList.known([sshHost(2, 2222)], container)];

  // Then
  assert.deepEqual(known, [undefined, undefined]);
});
