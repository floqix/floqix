// Tests for the hosts' keys the app trusts (knownHosts.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { HostLine, type HostTarget } from './hostLine.ts';
import { KnownHosts } from './knownHosts.main.ts';

const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIB5Zp0bW3dq1T8yH2nG4kV7rX9mQ6sLcJfE0aR1uYtNo';

// The host over SSH that line, as the app keeps it (see HostLine), says to reach. The tests
// give it only such lines, so it throws on any other, rather than hand on what isn't one.
function target(line: string): Extract<HostTarget, { kind: 'ssh' }> {
  const read = HostLine.read(line);
  if (!('kind' in read) || read.kind !== 'ssh') throw new Error(`${line} isn't a host's line to reach over SSH.`);
  return read;
}

// An app data folder of the test's own, removed once the test is over.
function dataFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-known-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

test("trusts a host's key at its addresses, in place of any it had there, and keeps the other hosts'", async (t) => {
  // Given
  const folder = dataFolder(t);
  const hosts = [`ubuntu@192.168.1.20,203.0.113.7 ${KEY}`, `pi@10.0.0.9:2222 ${KEY}`, `ubuntu@203.0.113.7 ${OTHER}`].map(target);

  // When
  for (const host of hosts) await KnownHosts.pin(folder, host);

  // Then
  const lines = fs.readFileSync(KnownHosts.file(folder), 'utf8').trim().split('\n');
  assert.deepEqual(lines, [`[10.0.0.9]:2222 ${KEY}`, `203.0.113.7 ${OTHER}`]);
});

test('knows the keys it trusts, each at its own address alone', async (t) => {
  // Given
  const folder = dataFolder(t);
  await KnownHosts.pin(folder, target(`floqix@build-box ${KEY}`));
  const hosts = [`floqix@build-box ${KEY}`, `floqix@build-box ${OTHER}`, `floqix@build-box:2222 ${KEY}`].map(target);

  // When
  const trusted = await Promise.all(hosts.map((host) => KnownHosts.trusts(folder, host)));

  // Then
  assert.deepEqual(trusted, [true, false, false]);
});

test('knows a host it has a key for, whichever key that is', async (t) => {
  // Given
  const folder = dataFolder(t);
  await KnownHosts.pin(folder, target(`floqix@build-box ${KEY}`));
  const hosts = [`floqix@build-box ${KEY}`, `floqix@build-box ${OTHER}`, `floqix@build-box:2222 ${KEY}`].map(target);

  // When
  const known = await Promise.all(hosts.map((host) => KnownHosts.knows(folder, host)));

  // Then
  assert.deepEqual(known, [true, true, false]);
});
