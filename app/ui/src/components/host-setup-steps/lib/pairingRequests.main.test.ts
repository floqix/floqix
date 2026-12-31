// Tests for reading the host to set up, as the page sends it (pairingRequests.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PairingRequests } from './pairingRequests.main.ts';

const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';

test('takes a pairing request from the page: a kind of host, an address, a port and a code, with an IPv6 address bare', () => {
  // Given
  const sent = [
    { kind: 'container', address: ' my-pc ', port: 2222, code: CODE },
    { kind: 'ssh-host', address: '[2001:db8::7]', port: 2223, code: CODE },
  ];

  // When
  const requests = sent.map((each) => PairingRequests.read(each));

  // Then
  assert.deepEqual(requests, [
    { kind: 'container', address: 'my-pc', port: 2222, code: CODE },
    { kind: 'ssh-host', address: '2001:db8::7', port: 2223, code: CODE },
  ]);
});

test('takes the line that reached a host the app has already, and leaves out one that is no text', () => {
  // Given
  const reach = 'floqix@my-pc:2222 ssh-ed25519 AAAA';
  const sent = [
    { kind: 'container', address: 'my-pc', port: 2222, code: CODE, reach },
    { kind: 'container', address: 'my-pc', port: 2222, code: CODE, reach: { line: reach } },
  ];

  // When
  const requests = sent.map((each) => PairingRequests.read(each));

  // Then
  assert.deepEqual(requests, [
    { kind: 'container', address: 'my-pc', port: 2222, code: CODE, reach },
    { kind: 'container', address: 'my-pc', port: 2222, code: CODE },
  ]);
});

test("takes nothing that isn't a pairing request, as what the page sends can't be trusted", () => {
  // Given
  const sent: unknown[] = [
    null,
    'my-pc',
    { kind: 'container', address: '-oProxyCommand=calc', port: 2222, code: CODE },
    { kind: 'container', address: 'my-pc', port: 0, code: CODE },
    { kind: 'container', address: 'my-pc', port: 65536, code: CODE },
    { kind: 'container', address: 'my-pc', port: 22.5, code: CODE },
    { kind: 'container', address: 'my-pc', port: '2222', code: CODE },
    { kind: 'container', address: 'my-pc', port: 2222, code: 'not-a-code' },
    { kind: 'container', address: 'my-pc', port: 2222 },
    { kind: 'laptop', address: 'my-pc', port: 2222, code: CODE },
    { address: 'my-pc', port: 2222, code: CODE },
  ];

  // When
  const requests = sent.map((each) => PairingRequests.read(each));

  // Then
  assert.deepEqual(
    requests,
    sent.map(() => undefined),
  );
});
