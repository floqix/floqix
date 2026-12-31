// Tests for the app's SSH client (realSshClient.main.ts). Some of them run the system's ssh,
// against a server that only takes the connections it gets, so they skip themselves where
// there's no ssh. npm test runs them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import net, { type AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { SshTarget } from '../../host-target/sshTarget.ts';
import { RealSshClient } from './realSshClient.main.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

const hasSsh = spawnSync('ssh', ['-V'], { windowsHide: true }).error === undefined;

// An app data folder of the test's own, removed once the test is over.
function dataFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-ssh-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// The port of a server of the test's own, which hands onConnection each connection it gets.
async function listeningPort(t: TestContext, onConnection: (socket: net.Socket) => void) {
  const server = net.createServer((socket) => {
    socket.on('error', () => {});
    onConnection(socket);
  });
  t.after(() => server.close());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  // As it listens on a port rather than a pipe.
  return (server.address() as AddressInfo).port;
}

test('connects once to a host with one address', { skip: !hasSsh && 'ssh is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t);
  // ssh is the one that speaks first, with its version.
  const spoken = Promise.withResolvers<void>();
  const connections: net.Socket[] = [];
  const port = await listeningPort(t, (socket) => {
    connections.push(socket);
    socket.once('data', () => spoken.resolve());
  });

  // When
  const command = await new RealSshClient(folder).connect(new SshTarget(RealSshClient.USER, [{ host: '127.0.0.1', port }], KEY));
  t.after(() => command.kill());
  await spoken.promise;

  // Then
  assert.equal(connections.length, 1);
});

test('says what ssh said of an unverified connection that went nowhere, once it has ended', { skip: !hasSsh && 'ssh is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t);
  fs.mkdirSync(path.join(folder, 'ssh'));
  const port = await listeningPort(t, (socket) => socket.destroy());
  const connection = await new RealSshClient(folder).connectUnverified('127.0.0.1', port);
  t.after(() => connection.close());

  // When
  const said = await connection.whatItSaid();

  // Then
  // How ssh words it differs with how the connection ended, but it always says where.
  assert.match(said, new RegExp(`127\\.0\\.0\\.1 port ${port}`));
});

test("tells an SSH server that refused the app's key from a connection that dropped", () => {
  // Given
  const said = [
    'claude@192.168.1.20: Permission denied (publickey).\r\n',
    'kex_exchange_identification: Connection closed by remote host\r\nConnection closed by 192.168.1.20 port 2222\r\n',
    'Connection reset by 192.168.1.20 port 2222\r\n',
    '',
  ];

  // When
  const refused = said.map((each) => RealSshClient.refusedKey(each));

  // Then
  assert.deepEqual(refused, [true, false, false, false]);
});
