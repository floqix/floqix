// Tests for an attempt at pairing with a remote host (pairingAttempt.main.ts): checking the
// proof of the pairing code against the host key ssh was shown, and what each answer that
// isn't a proof means. npm test runs them. They run no ssh, which would need a container to
// log in to: check.ts, in host/scripts/container/ and in host/scripts/ssh-host/, pairs with
// one over SSH, as the app does.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import { Ssh } from '../../../../../../../../../../lib/ssh.main.ts';
import { PairingAttempt } from './pairingAttempt.main.ts';

const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';
const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb';

test('takes a proof made with the code, for its nonce and the key ssh was shown, as the host server makes it', () => {
  // Given
  const proof = crypto.createHmac('sha256', CODE).update(`${NONCE}\n${HOST_KEY}`).digest('hex');

  // When
  const proves = PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY);

  // Then
  assert.equal(proves, true);
});

test("rejects a proof made for another key, as something answering in the container's place would send", () => {
  // Given
  const proof = PairingAttempt.proofOf(CODE, NONCE, OTHER_KEY);

  // When
  const proves = PairingAttempt.proves(proof, CODE, NONCE, HOST_KEY);

  // Then
  assert.equal(proves, false);
});

test("rejects a proof made with another code, or for another nonce, or that isn't one", () => {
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

test('tells an SSH server that refused the app from a connection that dropped', () => {
  // Given
  const said = [
    'claude@192.168.1.20: Permission denied (publickey).\r\n',
    'kex_exchange_identification: Connection closed by remote host\r\nConnection closed by 192.168.1.20 port 2222\r\n',
    'Connection reset by 192.168.1.20 port 2222\r\n',
    '',
  ];

  // When
  const refused = said.map((each) => PairingAttempt.wasRefused(each));

  // Then
  assert.deepEqual(refused, [true, false, false, false]);
});

test('takes an answer that the code has expired as that, and any other without a proof as from something the command has yet to run on', () => {
  // Given
  // What the host server answers pair with, now and before it could pair.
  const answers = [
    '{"id":2,"error":{"message":"The pairing code has expired: run the command that the app shows again."}}',
    '{"id":2,"error":{"message":"No pairing code is kept for this key: run the command that the app shows again."}}',
    '{"id":2,"error":{"message":"There\'s no request called pair."}}',
    'Welcome to Ubuntu',
  ];

  // When
  const outcomes = answers.map((answer) => PairingAttempt.withoutProof(answer).kind);

  // Then
  assert.deepEqual(outcomes, ['code-expired', 'refused', 'refused', 'refused']);
});

test('reads the user Claude runs as beside the proof, which a container from before it said so leaves out', () => {
  // Given
  const answers = ['{"id":2,"result":{"proof":"ab12","user":"dev"}}', '{"id":2,"result":{"proof":"ab12"}}', '{"id":2,"error":{"message":"No."}}', 'Welcome to Ubuntu'];

  // When
  const read = answers.map((answer) => PairingAttempt.answerIn(answer));

  // Then
  assert.deepEqual(read, [{ proof: 'ab12', user: 'dev' }, { proof: 'ab12' }, {}, {}]);
});

test("logs in the first time trusting the host key it's shown, in a known_hosts file of its own, and adds no other", () => {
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
