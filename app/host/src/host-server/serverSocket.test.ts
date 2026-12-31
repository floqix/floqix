import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import { text } from 'node:stream/consumers';
import { test, type TestContext } from 'node:test';
import { ServerSocket } from './serverSocket.ts';
import { TestSocket } from '../test-helpers/testSocket.ts';

// The socket at path, which says hello to each connection and ends it, even one that has gone by
// then, as another server's does that only looks whether one answers there. It's closed when the
// test t ends.
function greetingSocket(t: TestContext, path: string) {
  const socket = new ServerSocket(path, (connection) => connection.on('error', () => {}).end('hello'));
  t.after(() => socket.close());
  return socket;
}

test('hands each connection that comes in to its server', async (t) => {
  // Given
  const path = TestSocket.newPath();
  await greetingSocket(t, path).listen();

  // When
  const said = await text(net.connect(path));

  // Then
  assert.equal(said, 'hello');
});

test('won’t listen where a server answers already', async (t) => {
  // Given
  const path = TestSocket.newPath();
  await greetingSocket(t, path).listen();

  // When
  const listening = greetingSocket(t, path).listen();

  // Then
  await assert.rejects(listening, /running at .* already/);
});

test('listens where a server that was killed left its socket file', { skip: process.platform === 'win32' && 'a named pipe, which Windows has for a socket, leaves no file' }, async (t) => {
  // Given
  const path = TestSocket.newPath();
  fs.writeFileSync(path, '');

  // When
  await greetingSocket(t, path).listen();
  const said = await text(net.connect(path));

  // Then
  assert.equal(said, 'hello');
});
