// Tests for the keys of the host server's own SSH server (sshKeys.ts): what it takes as an
// app's key, and how it authorizes one. scripts/container/check.ts and
// scripts/ssh-host/check.ts log in to the server itself, on each kind of host.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { SshKeys } from './sshKeys.ts';
import { Testing } from './testing.ts';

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
  SshKeys.authorize(data, KEY, CONNECT);
  SshKeys.authorize(data, KEY, CONNECT);
  SshKeys.authorize(data, OTHER, CONNECT);
}

test("takes an app's key, with its comment or without, its spaces made single", () => {
  // Given
  const bare = KEY.split(' ').slice(0, 2).join(' ');
  const texts = [KEY, `  ${KEY.replace(' ', '   ')}\n`, bare];

  // When
  const keys = texts.map(SshKeys.appKey);

  // Then
  assert.deepEqual(keys, [KEY, KEY, bare]);
});

test("takes nothing else as an app's key: no options, no second key, nothing to run", () => {
  // Given
  const texts = [
    undefined,
    '',
    'floqix-app',
    `command="sh" ${KEY}`,
    `restrict ${KEY}`,
    `${KEY}\n${OTHER}`,
    `${KEY} more`,
    `${KEY}; rm -rf /`,
    `${KEY}"`,
    'ssh-dss AAAAB3NzaC1kc3MAAACBAP',
    'ssh-ed25519 AAAA$(id)',
  ];

  // When
  const keys = texts.map(SshKeys.appKey);

  // Then
  assert.deepEqual(keys, texts.map(() => undefined));
});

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
  const data = Testing.tempFolder();

  // When
  const hostKey = SshKeys.authorize(data, KEY, CONNECT);

  // Then
  assert.match(hostKey, /^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/);
});

test("generates the server's host key where its config says", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const data = Testing.tempFolder();

  // When
  SshKeys.authorize(data, KEY, CONNECT);

  // Then
  assert.ok(fs.existsSync(SshKeys.hostKeyFile(data)));
});

test("generates the server's host key once, and gives it for each app's key it authorizes", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const data = Testing.tempFolder();
  const hostKey = SshKeys.authorize(data, KEY, CONNECT);

  // When
  const given = [SshKeys.authorize(data, KEY, CONNECT), SshKeys.authorize(data, OTHER, CONNECT)];

  // Then
  assert.deepEqual(given, [hostKey, hostKey]);
});

test("authorizes each app's key once, keeping the others", (t) => {
  // Given
  if (!hasKeygen) return t.skip('ssh-keygen isn’t here');
  const data = Testing.tempFolder();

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
  const data = Testing.tempFolder();

  // When
  authorizeTwoApps(data);
  const modes = [path.join(data, 'ssh'), path.join(data, 'ssh', 'authorized_keys'), SshKeys.hostKeyFile(data)].map((file) => fs.statSync(file).mode & 0o777);

  // Then
  assert.deepEqual(modes, [0o700, 0o600, 0o600]);
});
