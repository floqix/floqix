import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../../testing.ts';
import { MachineChecks } from './machineChecks.ts';

test('finds nothing wrong with a machine that has room on its disks', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false);

  // When
  const problems = await machine.problems();

  // Then
  assert.deepEqual(problems, []);
});

test('says what its program found', async () => {
  // Given
  const missing = path.join(Testing.tempFolder(), 'missing');
  const machine = new MachineChecks(missing, false);

  // When
  const problems = await machine.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'disk', why: `couldn't write a file in ${missing}: ENOENT` }]);
});

test('checks the machine of a server that keeps its records in the temporary folder', async () => {
  // Given
  const machine = new MachineChecks(undefined, false);

  // When
  const problems = await machine.problems();

  // Then
  assert.deepEqual(problems, []);
});

test('says that a program couldn’t start', async (t) => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false);
  const program = process.execPath;
  t.after(() => (process.execPath = program));
  process.execPath = path.join(os.tmpdir(), 'no-such-program');

  // When
  const [problem] = await machine.problems();

  // Then
  assert.deepEqual(problem, { check: 'process', why: `spawn ${process.execPath} ENOENT` });
});

test('says that a program didn’t end in time', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false, 1);

  // When
  const problems = await machine.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'process', why: "a program didn't end within 0.001 s" }]);
});

test('runs its program again once the last one has ended', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false);
  await machine.problems();

  // When
  const problems = await machine.problems();

  // Then
  assert.deepEqual(problems, []);
});
