// Tests for the remote host that Add a container looks for its container on
// (remoteHost.main.ts): what it takes from the page, and what it finds at an address and a
// port. npm test runs them. They run no ssh, which would need a container to log in to:
// host/scripts/check.ts pairs with one over SSH, as the app does.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';
import os from 'node:os';
import { test } from 'node:test';
import { RemoteHost } from './remoteHost.main.ts';

const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';

// A server on a free port of the local machine's, and the port.
async function listening() {
  const server = net.createServer((socket) => socket.destroy()).listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, port: (server.address() as AddressInfo).port };
}

test('takes a pairing request from the page: an address, a port and a code, with an IPv6 address bare', () => {
  // Given
  const sent = [
    { address: ' my-pc ', port: 2222, code: CODE },
    { address: '[2001:db8::7]', port: 2223, code: CODE },
  ];

  // When
  const requests = sent.map((each) => RemoteHost.requestOf(each));

  // Then
  assert.deepEqual(requests, [
    { address: 'my-pc', port: 2222, code: CODE },
    { address: '2001:db8::7', port: 2223, code: CODE },
  ]);
});

test("takes nothing that isn't a pairing request, as what the page sends can't be trusted", () => {
  // Given
  const sent: unknown[] = [
    null,
    'my-pc',
    { address: '-oProxyCommand=calc', port: 2222, code: CODE },
    { address: 'my-pc', port: 0, code: CODE },
    { address: 'my-pc', port: 65536, code: CODE },
    { address: 'my-pc', port: 22.5, code: CODE },
    { address: 'my-pc', port: '2222', code: CODE },
    { address: 'my-pc', port: 2222, code: 'not-a-code' },
    { address: 'my-pc', port: 2222 },
  ];

  // When
  const requests = sent.map((each) => RemoteHost.requestOf(each));

  // Then
  assert.deepEqual(
    requests,
    sent.map(() => null),
  );
});

test('finds what accepts connections at the address and port', async (t) => {
  // Given
  const { server, port } = await listening();
  t.after(() => server.close());
  const host = new RemoteHost({ address: '127.0.0.1', port, code: CODE }, os.tmpdir());

  // When
  const answer = await host.look(new AbortController().signal);

  // Then
  assert.equal(answer, 'open');
});

test('finds that the host is there, with nothing listening on the port', async () => {
  // Given
  // A port that was free a moment ago, and that nothing has taken since.
  const { server, port } = await listening();
  server.close();
  await once(server, 'close');
  const host = new RemoteHost({ address: '127.0.0.1', port, code: CODE }, os.tmpdir());

  // When
  const answer = await host.look(new AbortController().signal);

  // Then
  assert.equal(answer, 'port-closed');
});

test('finds that the hostname does not resolve', async () => {
  // Given
  // No hostname that ends in .invalid resolves, as RFC 2606 keeps those for this.
  const host = new RemoteHost({ address: 'my-pc.invalid', port: 2222, code: CODE }, os.tmpdir());

  // When
  const answer = await host.look(new AbortController().signal);

  // Then
  assert.equal(answer, 'unresolved');
});

test('ends a look that is stopped, as one that found nothing', async (t) => {
  // Given
  const { server, port } = await listening();
  t.after(() => server.close());
  const host = new RemoteHost({ address: '127.0.0.1', port, code: CODE }, os.tmpdir());

  // When
  const answer = await host.look(AbortSignal.abort());

  // Then
  assert.equal(answer, 'no-answer');
});
