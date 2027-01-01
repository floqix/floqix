// Tests for the one-time pairing codes that a host keeps for apps' keys (pairingCodes.ts), and
// how it proves one. scripts/container/check.ts pairs with a container itself, over SSH, as
// the app does, and scripts/ssh-host/check.ts with an SSH host.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { PairingCodes } from './pairingCodes.ts';
import { PairingCode } from './pairing-code/pairingCode.ts';
import { Refusal } from '../protocol/refusal.ts';
import { TestHostKey } from '../ssh-server/testHostKey.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { ThrownError } from '../test-helpers/thrownError.ts';

// An app's key, a code and a nonce, as the app makes them.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
const NONCE = '00112233445566778899aabbccddeeff';

// The host server's data, with the SSH server's key in it, as authorize leaves it.
function hostData() {
  const data = TempFolder.make();
  TestHostKey.writeTo(data);
  return data;
}

// The pairing codes of a host whose data has the server's key, with CODE kept for KEY.
function codesWithOne() {
  const codes = new PairingCodes(hostData());
  codes.offer(KEY, CODE);
  return codes;
}

test('proves the code kept for an app’s key with an HMAC of the nonce and the server’s key, keyed with the code', () => {
  // Given
  const codes = codesWithOne();

  // When
  const proof = codes.prove(KEY, NONCE);

  // Then
  assert.equal(proof, crypto.createHmac('sha256', CODE).update(`${NONCE}\n${TestHostKey.TEXT}`).digest('hex'));
});

test('finds the code for an app’s key however it’s spaced, and with or without its comment', () => {
  // Given
  const codes = codesWithOne();
  const bare = KEY.split(' ').slice(0, 2).join('   ');

  // When
  const proof = codes.prove(bare, NONCE);

  // Then
  assert.equal(proof, PairingCode.proofOf(CODE, NONCE, TestHostKey.TEXT));
});

test('spends a code once it has proved', () => {
  // Given
  const codes = codesWithOne();
  codes.prove(KEY, NONCE);

  // When
  const again = () => codes.prove(KEY, NONCE);

  // Then
  assert.throws(again, /No pairing code is kept for this key/);
});

test('refuses a code kept for another app’s key', () => {
  // Given
  const codes = codesWithOne();
  const other = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb floqix-app';

  // When
  const proving = () => codes.prove(other, NONCE);

  // Then
  assert.throws(proving, Refusal);
});

test('refuses a code 15 minutes after it was kept', () => {
  // Given
  const codes = new PairingCodes(hostData());
  const kept = Date.parse('2026-12-01T09:41:00Z');
  codes.offer(KEY, CODE, kept);

  // When
  const proving = () => codes.prove(KEY, NONCE, kept + 15 * 60 * 1000);

  // Then
  assert.throws(proving, /The pairing code has expired/);
});

test('proves a code just before it expires', () => {
  // Given
  const codes = new PairingCodes(hostData());
  const kept = Date.parse('2026-12-01T09:41:00Z');
  codes.offer(KEY, CODE, kept);

  // When
  const proof = codes.prove(KEY, NONCE, kept + 15 * 60 * 1000 - 1);

  // Then
  assert.equal(proof, PairingCode.proofOf(CODE, NONCE, TestHostKey.TEXT));
});

test('keeps only the last code an app’s key was given', () => {
  // Given
  const codes = codesWithOne();
  const newer = 'ffeeddccbbaa99887766554433221100';
  codes.offer(KEY, newer);

  // When
  const proof = codes.prove(KEY, NONCE);

  // Then
  assert.equal(proof, PairingCode.proofOf(newer, NONCE, TestHostKey.TEXT));
});

test('refuses a nonce that isn’t 16 bytes in hex, and keeps the code', () => {
  // Given
  const codes = codesWithOne();
  const nonces = ['', 'xyz', NONCE.slice(2), `${NONCE}\nmore`];

  // When
  const rejected = nonces.filter((nonce) => ThrownError.of(() => codes.prove(KEY, nonce)) instanceof Refusal);

  // Then
  assert.deepEqual({ rejected, proof: codes.prove(KEY, NONCE) }, { rejected: nonces, proof: PairingCode.proofOf(CODE, NONCE, TestHostKey.TEXT) });
});

test('keeps the codes where only the container’s own user can read them', (t: TestContext) => {
  // Given
  if (process.platform === 'win32') return t.skip('Windows gives a file no such modes');
  const data = hostData();

  // When
  new PairingCodes(data).offer(KEY, CODE);

  // Then
  const folder = path.join(data, 'ssh', 'pairing');
  const modes = [folder, ...fs.readdirSync(folder).map((file) => path.join(folder, file))].map((each) => fs.statSync(each).mode & 0o777);
  assert.deepEqual(modes, [0o700, 0o600]);
});
