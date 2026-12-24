import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ClaudeInstaller } from './claudeInstaller.ts';
import { Testing } from '../testing.ts';

// The mock of curl is a script, which Windows doesn't run as a program, as the installer's
// own isn't.
const NEEDS_LINUX = { skip: process.platform === 'win32' };

// Runs the installer where curl is a mock of it that does what lines say, in sh, and gives
// how it ended and what it printed.
function installWith(...lines: string[]) {
  const programs = Testing.tempFolder();
  fs.writeFileSync(path.join(programs, 'curl'), ['#!/bin/sh', ...lines, ''].join('\n'), { mode: 0o700 });
  const [command, ...args] = ClaudeInstaller.COMMAND;
  const { status, stdout, stderr } = spawnSync(command, args, { encoding: 'utf8', env: { ...process.env, PATH: `${programs}:${process.env.PATH}` } });
  return { status, stdout, stderr };
}

test('runs the installer that Anthropic publishes', NEEDS_LINUX, () => {
  // Given
  const curl = 'echo "echo ran what came from $2"';

  // When
  const ran = installWith(curl);

  // Then
  assert.deepEqual(ran, { status: 0, stdout: 'ran what came from https://claude.ai/install.sh\n', stderr: '' });
});

test('exits with the code the installer exits with', NEEDS_LINUX, () => {
  // Given
  const curl = 'echo "exit 3"';

  // When
  const { status } = installWith(curl);

  // Then
  assert.equal(status, 3);
});

test('runs nothing of an installer that didn’t download whole, and exits as curl did', NEEDS_LINUX, () => {
  // Given
  const curl = ['echo "echo half an installer ran"', 'echo "curl: (18) end of response with 9 bytes missing" >&2', 'exit 18'];

  // When
  const ran = installWith(...curl);

  // Then
  assert.deepEqual(ran, { status: 18, stdout: '', stderr: 'curl: (18) end of response with 9 bytes missing\n' });
});
