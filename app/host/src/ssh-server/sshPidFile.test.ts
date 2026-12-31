// Tests for the PID file of the host server's SSH server (sshPidFile.ts). sshd itself writes it
// on the hosts that scripts/ssh-host/check.ts and scripts/container/check.ts set up.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { SshPidFile } from './sshPidFile.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';

test("is there from when sshd writes it until it's removed", () => {
  // Given
  const data = TempFolder.make();
  fs.mkdirSync(path.join(data, 'ssh'));
  const file = new SshPidFile(data);
  const seen = [file.exists()];

  // When
  fs.writeFileSync(file.path(), '239\n');
  seen.push(file.exists());
  file.remove();
  seen.push(file.exists());

  // Then
  assert.deepEqual(seen, [false, true, false]);
});

test('can be removed when sshd has never written it', () => {
  // Given
  const file = new SshPidFile(TempFolder.make());

  // When
  const remove = () => file.remove();

  // Then
  assert.doesNotThrow(remove);
});
