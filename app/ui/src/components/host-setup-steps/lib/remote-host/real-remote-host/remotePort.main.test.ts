// Tests for whether a host accepts connections on a port (remotePort.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import net from 'node:net';
import { test } from 'node:test';
import { ClosedPort } from '../port-answer/closedPort.main.ts';
import { NoAnswer } from '../port-answer/noAnswer.main.ts';
import { OpenPort } from '../port-answer/openPort.main.ts';
import { UnresolvedHostname } from '../port-answer/unresolvedHostname.main.ts';
import { RemotePort } from './remotePort.main.ts';

// A server on a free port of the local machine's, and the port.
async function listening() {
  const server = net.createServer((socket) => socket.destroy()).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (address === null || typeof address === 'string') throw new Error('The server has no port.');
  return { server, port: address.port };
}

test('finds what accepts connections at the address and port', async (t) => {
  // Given
  const { server, port } = await listening();
  t.after(() => server.close());
  const remotePort = new RemotePort({ address: '127.0.0.1', port });

  // When
  const answer = await remotePort.answer(new AbortController().signal);

  // Then
  assert.deepEqual(answer, new OpenPort());
});

test('finds that the host is there, with nothing listening on the port', async () => {
  // Given
  // A port that was free a moment ago, and that nothing has taken since.
  const { server, port } = await listening();
  server.close();
  await once(server, 'close');
  const remotePort = new RemotePort({ address: '127.0.0.1', port });

  // When
  const answer = await remotePort.answer(new AbortController().signal);

  // Then
  assert.deepEqual(answer, new ClosedPort());
});

test('finds that the hostname does not resolve', async () => {
  // Given
  // No hostname that ends in .invalid resolves, as RFC 2606 keeps those for this.
  const remotePort = new RemotePort({ address: 'my-pc.invalid', port: 2222 });

  // When
  const answer = await remotePort.answer(new AbortController().signal);

  // Then
  assert.deepEqual(answer, new UnresolvedHostname());
});

test('ends a wait that is stopped, as one that had no answer', async (t) => {
  // Given
  const { server, port } = await listening();
  t.after(() => server.close());
  const remotePort = new RemotePort({ address: '127.0.0.1', port });

  // When
  const answer = await remotePort.answer(AbortSignal.abort());

  // Then
  assert.deepEqual(answer, new NoAnswer());
});
