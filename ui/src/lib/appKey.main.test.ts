// Tests for the app's own SSH key (appKey.main.ts). npm test runs them. Making the key runs
// the system's ssh-keygen, so they skip themselves where there's none.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { AppKey } from './appKey.main.ts';

// An app data folder of the test's own, removed once the test is over.
function dataFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-key-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

const hasKeygen = spawnSync('ssh-keygen', ['-?'], { windowsHide: true }).error === undefined;

test('makes the app its own ed25519 key', { skip: !hasKeygen && 'ssh-keygen is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t);

  // When
  const key = await AppKey.publicKey(folder);

  // Then
  assert.match(key, /^ssh-ed25519 [A-Za-z0-9+/]+=* floqix-app$/);
});

test("generates the app's key in its data folder", { skip: !hasKeygen && 'ssh-keygen is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t);

  // When
  await AppKey.publicKey(folder);

  // Then
  assert.ok(fs.existsSync(AppKey.keyFile(folder)));
});

test("generates the app's key once, and gives the same one after", { skip: !hasKeygen && 'ssh-keygen is not installed' }, async (t) => {
  // Given
  const folder = dataFolder(t);
  const first = await AppKey.publicKey(folder);

  // When
  const again = await AppKey.publicKey(folder);

  // Then
  assert.equal(again, first);
});
