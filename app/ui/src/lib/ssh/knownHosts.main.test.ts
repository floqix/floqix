// Tests for the hosts' keys the app trusts (knownHosts.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { HostLine } from '../hostLine.ts';
import type { SshHostTarget } from '../interfaces/SshHostTarget.ts';
import { KnownHosts } from './knownHosts.main.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIB5Zp0bW3dq1T8yH2nG4kV7rX9mQ6sLcJfE0aR1uYtNo';

// The host over SSH that line, as the app keeps it (see HostLine), says to reach. The tests
// give it only such lines, so it throws on any other, rather than hand on what isn't one.
function target(line: string): SshHostTarget {
  const read = HostLine.read(line);
  if (!('kind' in read) || read.kind !== 'ssh') throw new Error(`${line} isn't a host's line to reach over SSH.`);
  return read;
}

test("trusts a host's key at its addresses, in place of any it had there, and keeps the other hosts'", async (t) => {
  // Given
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-known-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const hosts = [`ubuntu@192.168.1.20,203.0.113.7 ${KEY}`, `pi@10.0.0.9:2222 ${KEY}`, `ubuntu@203.0.113.7 ${OTHER}`].map(target);

  // When
  for (const host of hosts) await KnownHosts.pin(folder, host);

  // Then
  const lines = fs.readFileSync(KnownHosts.file(folder), 'utf8').trim().split('\n');
  assert.deepEqual(lines, [`[10.0.0.9]:2222 ${KEY}`, `203.0.113.7 ${OTHER}`]);
});

test('reads the key ssh was shown from the known_hosts file it wrote, without the host it names', () => {
  // Given
  const written = `\n[203.0.113.7]:2222 ${KEY}\n`;

  // When
  const shown = KnownHosts.keyIn(written);

  // Then
  assert.equal(shown, KEY);
});

test('reads no key from a known_hosts file ssh wrote nothing to', () => {
  // Given
  const written = '';

  // When
  const shown = KnownHosts.keyIn(written);

  // Then
  assert.equal(shown, null);
});
