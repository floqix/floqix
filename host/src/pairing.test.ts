// Tests for the one-time pairing codes (pairing.ts): what's taken as a code, and how a
// host proves one it keeps for an app's key. scripts/container/check.ts pairs with a
// container itself, over SSH, as the app does, and scripts/ssh-host/check.ts with an SSH host.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Pairing } from './pairing.ts';
import { Refusal } from './refusal.ts';
import { Testing } from './testing.ts';

// An app's key, as the app makes it, a code and a nonce, as the app makes them, and the
// SSH server's key, as ssh-keygen writes it beside the server's private key.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';
const HOST_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHostKeyOfTheContainersOwnSshServerForTests';

// The host server's data, with the SSH server's key in it, as authorize leaves it.
function hostData() {
  const data = Testing.tempFolder();
  fs.mkdirSync(path.join(data, 'ssh'));
  fs.writeFileSync(path.join(data, 'ssh', 'host_ed25519_key.pub'), `${HOST_KEY} floqix-host\n`);
  return data;
}

// The pairing codes of a host whose data has the server's key, with CODE kept for KEY.
function pairingWithCode() {
  const pairing = new Pairing(hostData());
  pairing.offer(KEY, CODE);
  return pairing;
}

test('takes a code of 16 bytes in hex, its spaces trimmed, and nothing else', () => {
  // Given
  const texts = [CODE, ` ${CODE}\r\n`, CODE.toUpperCase(), CODE.slice(1), `${CODE}0`, `${CODE} rm -rf /`, ''];

  // When
  const codes = texts.map(Pairing.codeOf);

  // Then
  assert.deepEqual(codes, [CODE, CODE, null, null, null, null, null]);
});

test('proves the code kept for an app’s key with an HMAC of the nonce and the server’s key, keyed with the code', () => {
  // Given
  const pairing = pairingWithCode();

  // When
  const proof = pairing.prove(KEY, NONCE);

  // Then
  assert.equal(proof, crypto.createHmac('sha256', CODE).update(`${NONCE}\n${HOST_KEY}`).digest('hex'));
});

test('finds the code for an app’s key however it’s spaced, and with or without its comment', () => {
  // Given
  const pairing = pairingWithCode();
  const bare = KEY.split(' ').slice(0, 2).join('   ');

  // When
  const proof = pairing.prove(bare, NONCE);

  // Then
  assert.equal(proof, Pairing.proofOf(CODE, NONCE, HOST_KEY));
});

test('spends a code once it has proved', () => {
  // Given
  const pairing = pairingWithCode();
  pairing.prove(KEY, NONCE);

  // When
  const again = () => pairing.prove(KEY, NONCE);

  // Then
  assert.throws(again, /No pairing code is kept for this key/);
});

test('refuses a code kept for another app’s key', () => {
  // Given
  const pairing = pairingWithCode();
  const other = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb floqix-app';

  // When
  const proving = () => pairing.prove(other, NONCE);

  // Then
  assert.throws(proving, Refusal);
});

test('refuses a code 15 minutes after it was kept', () => {
  // Given
  const pairing = new Pairing(hostData());
  const kept = Date.parse('2026-12-01T09:41:00Z');
  pairing.offer(KEY, CODE, kept);

  // When
  const proving = () => pairing.prove(KEY, NONCE, kept + 15 * 60 * 1000);

  // Then
  assert.throws(proving, /The pairing code has expired/);
});

test('proves a code just before it expires', () => {
  // Given
  const pairing = new Pairing(hostData());
  const kept = Date.parse('2026-12-01T09:41:00Z');
  pairing.offer(KEY, CODE, kept);

  // When
  const proof = pairing.prove(KEY, NONCE, kept + 15 * 60 * 1000 - 1);

  // Then
  assert.equal(proof, Pairing.proofOf(CODE, NONCE, HOST_KEY));
});

test('keeps only the last code an app’s key was given', () => {
  // Given
  const pairing = pairingWithCode();
  const newer = 'ffeeddccbbaa99887766554433221100';
  pairing.offer(KEY, newer);

  // When
  const proof = pairing.prove(KEY, NONCE);

  // Then
  assert.equal(proof, Pairing.proofOf(newer, NONCE, HOST_KEY));
});

test('refuses a nonce that isn’t 16 bytes in hex, and keeps the code', () => {
  // Given
  const pairing = pairingWithCode();
  const nonces = ['', 'xyz', NONCE.slice(2), `${NONCE}\nmore`];

  // When
  const rejected = nonces.filter((nonce) => Testing.failsWith(() => pairing.prove(KEY, nonce), Refusal));

  // Then
  assert.deepEqual({ rejected, proof: pairing.prove(KEY, NONCE) }, { rejected: nonces, proof: Pairing.proofOf(CODE, NONCE, HOST_KEY) });
});

test('keeps the codes where only the container’s own user can read them', (t: TestContext) => {
  // Given
  if (process.platform === 'win32') return t.skip('Windows gives a file no such modes');
  const data = hostData();

  // When
  new Pairing(data).offer(KEY, CODE);

  // Then
  const folder = path.join(data, 'ssh', 'pairing');
  const modes = [folder, ...fs.readdirSync(folder).map((file) => path.join(folder, file))].map((each) => fs.statSync(each).mode & 0o777);
  assert.deepEqual(modes, [0o700, 0o600]);
});
