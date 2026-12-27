// Tests for the PID file of the host server's SSH server (sshPidFile.ts). sshd itself writes it
// on the hosts that scripts/ssh-host/check.ts and scripts/container/check.ts set up.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { SshPidFile } from './sshPidFile.ts';
import { Testing } from './testing.ts';

test("is there from when sshd writes it until it's removed", () => {
  // Given
  const data = Testing.tempFolder();
  fs.mkdirSync(path.join(data, 'ssh'));
  const seen = [SshPidFile.exists(data)];

  // When
  fs.writeFileSync(SshPidFile.path(data), '239\n');
  seen.push(SshPidFile.exists(data));
  SshPidFile.remove(data);
  seen.push(SshPidFile.exists(data));

  // Then
  assert.deepEqual(seen, [false, true, false]);
});

test('can be removed when sshd has never written it', () => {
  // Given
  const data = Testing.tempFolder();

  // When
  const remove = () => SshPidFile.remove(data);

  // Then
  assert.doesNotThrow(remove);
});
