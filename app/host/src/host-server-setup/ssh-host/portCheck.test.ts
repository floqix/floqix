// Tests for whether a port is free (portCheck.ts).
import assert from 'node:assert/strict';
import { once } from 'node:events';
import net, { type AddressInfo } from 'node:net';
import { test, type TestContext } from 'node:test';
import { PortCheck } from './portCheck.ts';

// A server that listens on a port of the system's choosing until the test t ends, and that
// port.
async function listening(t: TestContext) {
  const server = net.createServer().listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  // It listens on a port, not a socket's path, so its address is an AddressInfo.
  return { server, port: (server.address() as AddressInfo).port };
}

test('says that a port something listens on is taken', async (t) => {
  // Given
  const { port } = await listening(t);

  // When
  const free = await PortCheck.isFree(port);

  // Then
  assert.equal(free, false);
});

test('says that a port is free once nothing listens on it', async (t) => {
  // Given
  const { server, port } = await listening(t);
  server.close();
  await once(server, 'close');

  // When
  const free = await PortCheck.isFree(port);

  // Then
  assert.equal(free, true);
});
