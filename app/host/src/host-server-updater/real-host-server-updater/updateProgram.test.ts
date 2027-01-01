// Tests for a program that an update runs, with real programs, and Linux's /dev/full, which is
// like a file on a disk that's full: nothing can be written to it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { test } from 'node:test';
import { UpdateProgram } from './updateProgram.ts';

const NEEDS_FULL_DISK = { skip: !fs.existsSync('/dev/full') };
// The toolbox has no curl (see realHostServerUpdater.test.ts).
const NEEDS_CURL = { skip: NEEDS_FULL_DISK.skip || Boolean(spawnSync('curl', ['--version']).error) };

const DISK_FULL = "the host's disk is full. Make some room on it, then try again.";

// Runs program with args, which fails, and gives why.
async function reasonOf(program: string, args: string[]) {
  const failure = await UpdateProgram.run(program, args).then(() => undefined, (error: unknown) => error);
  return UpdateProgram.reasonOf(failure);
}

test('resolves with what the program wrote to stdout', async () => {
  // Given
  const args = ['-p', '1 + 1'];

  // When
  const printed = await UpdateProgram.run(process.execPath, args);

  // Then
  assert.equal(printed.trim(), '2');
});

test('gives the program its input', async () => {
  // Given
  const args = ['-e', 'process.stdin.pipe(process.stdout)'];

  // When
  const printed = await UpdateProgram.run(process.execPath, args, 'hello');

  // Then
  assert.equal(printed, 'hello');
});

test('says why a program failed by the last line it wrote to stderr', async () => {
  // Given
  const args = ['-e', "console.error('Trying…'); console.error('It broke.'); process.exit(1)"];

  // When
  const reason = await reasonOf(process.execPath, args);

  // Then
  assert.equal(reason, 'It broke.');
});

test('says how a program couldn’t start', async () => {
  // Given
  const program = 'no-such-program';

  // When
  const reason = await reasonOf(program, []);

  // Then
  assert.equal(reason, 'spawn no-such-program ENOENT');
});

test('says that the disk is full when a program couldn’t write to it', NEEDS_FULL_DISK, async () => {
  // Given
  const args = ['/etc/passwd', '/dev/full'];

  // When
  const reason = await reasonOf('cp', args);

  // Then
  assert.equal(reason, DISK_FULL);
});

test('says that the disk is full when curl couldn’t write to it', NEEDS_CURL, async () => {
  // Given
  const args = ['-fsSL', '-o', '/dev/full', 'file:///etc/passwd'];

  // When
  const reason = await reasonOf('curl', args);

  // Then
  assert.equal(reason, DISK_FULL);
});
