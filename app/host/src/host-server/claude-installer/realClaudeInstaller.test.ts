import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { text } from 'node:stream/consumers';
import { test } from 'node:test';
import { RealClaudeInstaller } from './realClaudeInstaller.ts';
import { TempFolder } from '../../test-helpers/tempFolder.ts';

// The mock of curl is a script, which Windows doesn't run as a program, as the installer's
// own isn't.
const NEEDS_LINUX = { skip: process.platform === 'win32' };

// Runs the installer where curl is a mock of it that does what lines say, in sh, and gives
// how it ended and what it printed.
async function installWith(...lines: string[]) {
  const programs = TempFolder.make();
  fs.writeFileSync(path.join(programs, 'curl'), ['#!/bin/sh', ...lines, ''].join('\n'), { mode: 0o700 });
  const installer = new RealClaudeInstaller().start(programs, { ...process.env, PATH: `${programs}:${process.env.PATH}` });
  const [stdout, stderr, [code]] = await Promise.all([text(installer.stdout), text(installer.stderr), once(installer, 'close')]);
  return { code, stdout, stderr };
}

test('runs the installer that Anthropic publishes', NEEDS_LINUX, async () => {
  // Given
  const curl = 'echo "echo ran what came from $2"';

  // When
  const ran = await installWith(curl);

  // Then
  assert.deepEqual(ran, { code: 0, stdout: `${RealClaudeInstaller.DOWNLOADED}\nran what came from https://claude.ai/install.sh\n`, stderr: '' });
});

test('exits with the code the installer exits with', NEEDS_LINUX, async () => {
  // Given
  const curl = 'echo "exit 3"';

  // When
  const { code } = await installWith(curl);

  // Then
  assert.equal(code, 3);
});

test('runs nothing of an installer that didn’t download whole, and exits as curl did', NEEDS_LINUX, async () => {
  // Given
  const curl = ['echo "echo half an installer ran"', 'echo "curl: (18) end of response with 9 bytes missing" >&2', 'exit 18'];

  // When
  const ran = await installWith(...curl);

  // Then
  assert.deepEqual(ran, { code: 18, stdout: '', stderr: 'curl: (18) end of response with 9 bytes missing\n' });
});
