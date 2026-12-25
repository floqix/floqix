// Tests for how the app reaches a host over SSH (realHostReach.main.ts), with the system's ssh
// and a server that only counts the connections it gets, so they skip themselves where
// there's no ssh. npm test runs them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import net, { type AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { RealHostReach } from './realHostReach.main.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

const hasSsh = spawnSync('ssh', ['-V'], { windowsHide: true }).error === undefined;

test('connects once to a host with one address', { skip: !hasSsh && 'ssh is not installed' }, async (t) => {
  // Given
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-reach-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  // ssh is the one that speaks first, with its version.
  const spoken = Promise.withResolvers<void>();
  const connections: net.Socket[] = [];
  const server = net.createServer((socket) => {
    connections.push(socket);
    socket.on('error', () => {});
    socket.once('data', () => spoken.resolve());
  });
  t.after(() => server.close());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  // As it listens on a port rather than a pipe.
  const { port } = server.address() as AddressInfo;

  // When
  const ssh = await new RealHostReach().command(`floqix@127.0.0.1:${port} ${KEY}`, folder);
  t.after(() => ssh.kill());
  await spoken.promise;

  // Then
  assert.equal(connections.length, 1);
});
