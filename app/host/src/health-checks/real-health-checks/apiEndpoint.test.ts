import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiEndpoint } from './apiEndpoint.ts';
import { ListeningServer } from './listeningServer.ts';

// The address that `claude auth status --text` names, as "hostname:port", or undefined when it
// names none to try, when it prints lines after those that say who's signed in.
function addressIn(...lines: string[]) {
  const status = ['Login method: Claude Max account', 'Organization: Someone', 'Email: someone@example.com', ...lines, ''].join('\n');
  const endpoint = ApiEndpoint.namedIn(status);
  return endpoint && `${endpoint.hostname}:${endpoint.port}`;
}

test('is Anthropic’s, unless claude names another', () => {
  // Given
  const lines: string[] = [];

  // When
  const address = addressIn(...lines);

  // Then
  assert.equal(address, 'api.anthropic.com:443');
});

test('is the gateway that claude is set to use', () => {
  // Given
  const line = 'Anthropic base URL: https://gateway.example.com/anthropic';

  // When
  const address = addressIn(line);

  // Then
  assert.equal(address, 'gateway.example.com:443');
});

test('is the proxy that claude goes through, whatever it reaches through that', () => {
  // Given
  const lines = ['Anthropic base URL: https://gateway.example.com', 'Proxy: http://proxy.example.com:3128'];

  // When
  const address = addressIn(...lines);

  // Then
  assert.equal(address, 'proxy.example.com:3128');
});

test('is none to try for another provider, or for a proxy that isn’t a URL', () => {
  // Given
  const lines = ['API provider: AWS Bedrock', 'Proxy: proxy.example.com:3128'];

  // When
  const addresses = lines.map((line) => addressIn(line));

  // Then
  assert.deepEqual(addresses, [undefined, undefined]);
});

test('takes an IPv6 address out of its brackets, and the port that goes with http', () => {
  // Given
  const line = 'Anthropic base URL: http://[::1]';

  // When
  const address = addressIn(line);

  // Then
  assert.equal(address, '::1:80');
});

test('connects to a server that takes connections', async (t) => {
  // Given
  const server = await ListeningServer.start();
  t.after(() => server.close());

  // When
  const connecting = new ApiEndpoint(new URL(server.url())).connect();

  // Then
  await assert.doesNotReject(connecting);
});

test('says why it couldn’t connect', async () => {
  // Given
  // Nothing listens at port 1.
  const endpoint = new ApiEndpoint(new URL('http://127.0.0.1:1'));

  // When
  const connecting = endpoint.connect();

  // Then
  await assert.rejects(connecting, { message: "couldn't connect to 127.0.0.1: ECONNREFUSED" });
});
