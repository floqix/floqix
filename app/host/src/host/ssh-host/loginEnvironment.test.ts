import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { LoginEnvironment } from './loginEnvironment.ts';
import { TempFolder } from '../../test-helpers/tempFolder.ts';

// The tests mock the user's shell with a script, which only Linux and macOS run as a program.
// The host server runs outside the container only on Linux.
const skip = process.platform === 'win32';

// A mock of the user's shell, which does what startup says, as a shell's startup files do,
// and then runs what it's given, as a shell run with -ilc does. Gives its path.
function shellThat(startup: string) {
  const shell = path.join(TempFolder.make(), 'shell');
  fs.writeFileSync(shell, `#!/bin/sh\n${startup}\neval "$2"\n`, { mode: 0o700 });
  return shell;
}

test("takes a variable that the user's shell sets as they log in", { skip }, async () => {
  // Given
  const shell = shellThat('export FLOQIX_TEST=from-the-shell');

  // When
  const environment = await LoginEnvironment.ofShell(shell);

  // Then
  assert.equal(environment?.FLOQIX_TEST, 'from-the-shell');
});

test("reads past what the shell's startup files print", { skip }, async () => {
  // Given
  const shell = shellThat('echo "Welcome back! {1}"; export FLOQIX_TEST=still-read');

  // When
  const environment = await LoginEnvironment.ofShell(shell);

  // Then
  assert.equal(environment?.FLOQIX_TEST, 'still-read');
});

test('leaves out what says how the host server itself was started', { skip }, async () => {
  // Given
  const shell = shellThat('export HOST_SERVER_LOGIN=1 HOST_SERVER_COMMAND=/command HOST_SERVER_SSHD_CONFIG=/config HOST_SERVER_SSH_PORT=2300 HOST_SERVER_BUILD=1 HOST_SERVER_DATA=/data HOST_SERVER_BROWSER=/browser HOST_SERVER_KIND=ssh-host HOST_SERVER_UPDATE_CLAUDE=1 HOST_SERVER_VERSION=1.2.3 HOST_SERVER_ARCHIVE=/archive');

  // When
  const environment = await LoginEnvironment.ofShell(shell);

  // Then
  const names = Object.keys(environment ?? {}).filter((name) => name.startsWith('HOST_SERVER_'));
  assert.deepEqual(names, []);
});

test("times out on a shell that never gets to what it's asked", { skip }, async () => {
  // Given
  const shell = shellThat('sleep 60');

  // When
  const environment = await LoginEnvironment.ofShell(shell, 200);

  // Then
  assert.equal(environment, undefined);
});

test("doesn't wait for what the shell's startup files leave running", { skip }, async () => {
  // Given
  const shell = shellThat('sleep 60 & export FLOQIX_TEST=at-once');

  // When
  const environment = await LoginEnvironment.ofShell(shell, 30_000);

  // Then
  assert.equal(environment?.FLOQIX_TEST, 'at-once');
});

test("has no environment from a shell that isn't there", async () => {
  // Given
  const shell = path.join(TempFolder.make(), 'no-shell');

  // When
  const environment = await LoginEnvironment.ofShell(shell);

  // Then
  assert.equal(environment, undefined);
});

test('has no environment for a user who has no shell', async () => {
  // Given
  const shell = undefined;

  // When
  const environment = await LoginEnvironment.ofShell(shell);

  // Then
  assert.equal(environment, undefined);
});
