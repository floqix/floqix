// Tests for the keys of the host server's own SSH server (sshKeys.ts): how it authorizes an
// app's, and its own. scripts/container/check.ts and scripts/ssh-host/check.ts log in to the
// server itself, on each kind of host.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { SshKeys } from './sshKeys.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';

// An app's key, as the app makes it.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
// The command it's authorized for, as in the container.
const CONNECT = '/usr/local/bin/host-server connect';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb floqix-app';

// Whether ssh-keygen is here, as it is in the image and on Windows, to generate the
// server's host key with.
const hasKeygen = !spawnSync('ssh-keygen', ['-?'], { encoding: 'utf8' }).error;

// Authorizes KEY on the server whose data is in the folder data twice, as when its app
// adds the host again, and then OTHER, the key of an app on another machine.
function authorizeTwoApps(data: string) {
  const keys = new SshKeys(data);
  keys.authorize(KEY, CONNECT);
  keys.authorize(KEY, CONNECT);
  keys.authorize(OTHER, CONNECT);
}

test('authorizes a key for host-server connect alone', () => {
  // Given
  const key = KEY;

  // When
  const line = SshKeys.authorizedLine(key, CONNECT);

  // Then
  assert.equal(line, `restrict,command="/usr/local/bin/host-server connect" ${KEY}`);
});

test("gives the server's public host key as it authorizes an app's key", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const keys = new SshKeys(TempFolder.make());

  // When
  const hostKey = keys.authorize(KEY, CONNECT);

  // Then
  assert.match(hostKey, /^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/);
});

test("generates the server's host key where its config says", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const keys = new SshKeys(TempFolder.make());

  // When
  keys.authorize(KEY, CONNECT);

  // Then
  assert.ok(fs.existsSync(keys.hostKeyFile()));
});

test("generates the server's host key once, and gives it for each app's key it authorizes", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const keys = new SshKeys(TempFolder.make());
  const hostKey = keys.authorize(KEY, CONNECT);

  // When
  const given = [keys.authorize(KEY, CONNECT), keys.authorize(OTHER, CONNECT)];

  // Then
  assert.deepEqual(given, [hostKey, hostKey]);
});

test("authorizes each app's key once, keeping the others", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const data = TempFolder.make();

  // When
  authorizeTwoApps(data);
  const authorized = fs.readFileSync(path.join(data, 'ssh', 'authorized_keys'), 'utf8');

  // Then
  assert.equal(authorized, `${SshKeys.authorizedLine(KEY, CONNECT)}\n${SshKeys.authorizedLine(OTHER, CONNECT)}\n`);
});

test("keeps the server's keys from the container's other users", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  if (process.platform === 'win32') return t.skip('Windows gives a file no such modes');
  const data = TempFolder.make();

  // When
  authorizeTwoApps(data);
  const modes = [path.join(data, 'ssh'), path.join(data, 'ssh', 'authorized_keys'), new SshKeys(data).hostKeyFile()].map((file) => fs.statSync(file).mode & 0o777);

  // Then
  assert.deepEqual(modes, [0o700, 0o600, 0o600]);
});
