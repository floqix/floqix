// Tests for how Add a container pairs with a new host (hostPairing.main.ts and
// pairingAttempt.main.ts): what it takes from the page, waiting for the host on its port,
// and checking the proof of the pairing code against the key ssh was shown. npm test runs
// them. They run no ssh, which would need a host to sign in to: host/scripts/check.ts
// pairs with a container over SSH, as the app does.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import net from 'node:net';
import os from 'node:os';
import { test } from 'node:test';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { HostCheck } from '../host-check/hostCheck.main.ts';
import { HostPairing } from './hostPairing.main.ts';
import { PairingAttempt } from './pairingAttempt.main.ts';

const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';
const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb';

// Has server take connections on a free port of this computer's, and gives the port.
async function listen(server: net.Server) {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  // A server on a port, rather than a pipe, has an address with the port in it.
  if (address === null || typeof address === 'string') throw new Error("The server isn't on a port.");
  return address.port;
}

test('takes a pairing request from the page: an address, a port and a code, with an IPv6 address bare', () => {
  // Given
  const sent = [
    { address: ' my-pc ', port: 2222, code: CODE },
    { address: '[2001:db8::7]', port: 2223, code: CODE },
  ];

  // When
  const requests = sent.map((each) => HostPairing.requestOf(each));

  // Then
  assert.deepEqual(requests, [
    { address: 'my-pc', port: 2222, code: CODE },
    { address: '2001:db8::7', port: 2223, code: CODE },
  ]);
});

test('turns down a pairing request that isn’t one, as what the page sends can’t be trusted', () => {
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
  const requests = sent.map((each) => HostPairing.requestOf(each));

  // Then
  assert.deepEqual(
    requests,
    sent.map(() => null),
  );
});

test('a pretend pairing gives the line that reaches the host, with a key of its own', () => {
  // Given
  const request = { address: '2001:db8::7', port: 2223, code: CODE };

  // When
  const line = HostPairing.pretendLine(request);

  // Then
  assert.match(line, /^claude@\[2001:db8::7\]:2223 ssh-ed25519 [A-Za-z0-9+/]+$/);
});

test('takes a proof made with the code, for its nonce and the key ssh was shown, as the host makes it', () => {
  // Given
  const proof = crypto.createHmac('sha256', CODE).update(`${NONCE}\n${HOST_KEY}`).digest('hex');

  // When
  const proves = PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY);

  // Then
  assert.equal(proves, true);
});

test('turns down a proof made for another key, as something answering in the host’s place would send', () => {
  // Given
  const proof = PairingAttempt.proofOf(CODE, NONCE, OTHER_KEY);

  // When
  const proves = PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY);

  // Then
  assert.equal(proves, false);
});

test('turns down a proof made with another code, or for another nonce, or that isn’t one', () => {
  // Given
  const proofs: unknown[] = [
    PairingAttempt.proofOf('ffeeddccbbaa99887766554433221100', NONCE, HOST_KEY),
    PairingAttempt.proofOf(CODE, 'ffeeddccbbaa99887766554433221100', HOST_KEY),
    '',
    null,
    PairingAttempt.proofOf(CODE, NONCE, HOST_KEY).slice(1),
  ];

  // When
  const proving = proofs.map((proof) => PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY));

  // Then
  assert.deepEqual(
    proving,
    proofs.map(() => false),
  );
});

test('reads the key ssh was shown from the known_hosts file it wrote, without the host it names', () => {
  // Given
  const written = `\n[203.0.113.7]:2222 ${HOST_KEY}\n`;

  // When
  const shown = PairingAttempt.hostKeyIn(written);

  // Then
  assert.equal(shown, HOST_KEY);
});

test('reads no key from a known_hosts file ssh wrote nothing to', () => {
  // Given
  const written = '';

  // When
  const shown = PairingAttempt.hostKeyIn(written);

  // Then
  assert.equal(shown, null);
});

test('signs in the first time trusting the key the host shows, in a known_hosts file of its own, and adds no other', () => {
  // Given
  const knownHosts = 'C:\\Users\\me\\AppData\\Roaming\\floqix\\ssh\\known_hosts.pairing-1';

  // When
  const args = Ssh.pairingArgs('C:\\data', knownHosts, 'claude', '203.0.113.7', 2222);

  // Then
  const options = args.filter((_, index) => args[index - 1] === '-o');
  assert.deepEqual(
    options.filter((option) => /^(StrictHostKeyChecking|UpdateHostKeys|UserKnownHostsFile|GlobalKnownHostsFile|BatchMode)=/.test(option)),
    [
      'BatchMode=yes',
      'StrictHostKeyChecking=accept-new',
      'UpdateHostKeys=no',
      'UserKnownHostsFile="C:/Users/me/AppData/Roaming/floqix/ssh/known_hosts.pairing-1"',
      'GlobalKnownHostsFile="C:/Users/me/AppData/Roaming/floqix/ssh/known_hosts.pairing-1"',
    ],
  );
});

test('waits until something takes connections at the address and port, then passes', async (t) => {
  // Given
  // A port that nothing takes connections on yet, which a server takes a moment later,
  // as the host's SSH server does once its snippet has run.
  const server = net.createServer((socket) => socket.destroy());
  const port = await listen(server);
  await new Promise<void>((resolve) => server.close(() => resolve()));
  const waiting = HostPairing.step('test-waits', { address: '127.0.0.1', port, code: CODE }, 0, os.tmpdir());
  const later = net.createServer((socket) => socket.destroy());
  setTimeout(() => later.listen(port, '127.0.0.1'), 500);
  t.after(() => later.close());

  // When
  const problem = await waiting;

  // Then
  assert.equal(problem, null);
});

test('stops waiting for a host when its check is stopped', async () => {
  // Given
  const server = net.createServer();
  const port = await listen(server);
  await new Promise<void>((resolve) => server.close(() => resolve()));
  const waiting = HostPairing.step('test-stops', { address: '127.0.0.1', port, code: CODE }, 0, os.tmpdir());

  // When
  HostCheck.stop('test-stops');
  const problem = await waiting;

  // Then
  assert.equal(problem?.what, 'Stopped.');
});

test('gives no line for a check that paired with nothing', () => {
  // Given
  const check = 'test-unpaired';

  // When
  const line = HostPairing.pairedLine(check);

  // Then
  assert.equal(line, null);
});
