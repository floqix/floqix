// Tests for the container's SSH server's keys (ssh.ts): what it takes as an app's key,
// and how it lets one in. scripts/check.ts signs in to the server itself, in the image.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Ssh } from './ssh.ts';
import { Testing } from './testing.ts';

// An app's key, as the app makes it.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb floqix-app';

// Whether ssh-keygen is here, as it is in the image and on Windows, to make the server's
// key with.
const hasKeygen = !spawnSync('ssh-keygen', ['-?'], { encoding: 'utf8' }).error;

test("takes an app's key, with its comment or without, its spaces made single", () => {
  assert.equal(Ssh.appKey(KEY), KEY);
  assert.equal(Ssh.appKey(`  ${KEY.replace(' ', '   ')}\n`), KEY);
  assert.equal(Ssh.appKey(KEY.split(' ').slice(0, 2).join(' ')), KEY.split(' ').slice(0, 2).join(' '));
});

test("takes nothing else as an app's key: no options, no second key, nothing to run", () => {
  for (const text of [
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
  ]) {
    assert.equal(Ssh.appKey(text), null, JSON.stringify(text));
  }
});

test('lets a key in to host-server connect alone', () => {
  assert.equal(Ssh.authorizedLine(KEY), `restrict,command="/usr/local/bin/host-server connect" ${KEY}`);
});

test("makes the server's key once, and lets each app's key in once, keeping the others", { skip: !hasKeygen && 'ssh-keygen isn’t here' }, () => {
  const data = Testing.tempFolder();
  const hostKey = Ssh.authorize(data, KEY);
  assert.match(hostKey, /^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/);
  assert.ok(fs.existsSync(Ssh.hostKeyFile(data)));
  assert.equal(Ssh.authorize(data, KEY), hostKey);
  assert.equal(Ssh.authorize(data, OTHER), hostKey);
  const authorized = path.join(data, 'ssh', 'authorized_keys');
  assert.equal(fs.readFileSync(authorized, 'utf8'), `${Ssh.authorizedLine(KEY)}\n${Ssh.authorizedLine(OTHER)}\n`);
  if (process.platform !== 'win32') {
    assert.equal(fs.statSync(path.join(data, 'ssh')).mode & 0o777, 0o700);
    assert.equal(fs.statSync(authorized).mode & 0o777, 0o600);
    assert.equal(fs.statSync(Ssh.hostKeyFile(data)).mode & 0o777, 0o600);
  }
});
