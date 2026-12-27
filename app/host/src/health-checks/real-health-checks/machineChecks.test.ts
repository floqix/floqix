import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { HealthCheckResult } from '../../protocol.ts';
import { Testing } from '../../testing.ts';
import { MachineChecks } from './machineChecks.ts';

// Which checks results are of, with the problem that each found, if any.
function problemsIn(results: HealthCheckResult[]) {
  return results.map(({ check, problem }) => [check, problem]);
}

test('finds nothing wrong with a machine that has room on its disks', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false);

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(problemsIn(results), [
    ['process', undefined],
    ['disk', undefined],
  ]);
});

test('checks the memory too when it’s to', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), true);

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(results.map(({ check }) => check), ['process', 'disk', 'memory']);
});

test('says what its program found', async () => {
  // Given
  const missing = path.join(Testing.tempFolder(), 'missing');
  const machine = new MachineChecks(missing, false);

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(results, [{ check: 'process' }, { check: 'disk', problem: 'not-working', why: `couldn't write a file in ${missing}: ENOENT` }]);
});

test('checks the machine of a server that keeps its records in the temporary folder', async () => {
  // Given
  const machine = new MachineChecks(undefined, false);

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(problemsIn(results), [
    ['process', undefined],
    ['disk', undefined],
  ]);
});

test('says that a program couldn’t start, and nothing of what it would have checked', async (t) => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false);
  const program = process.execPath;
  t.after(() => (process.execPath = program));
  process.execPath = path.join(os.tmpdir(), 'no-such-program');

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(results, [{ check: 'process', problem: 'not-working', why: `couldn't start ${process.execPath}: ENOENT` }]);
});

test('says that a program didn’t exit in time', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false, 1);

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(results, [{ check: 'process', problem: 'not-exiting', why: "a program didn't exit within 0.001 s" }]);
});

test('runs its program again once the last one has exited', async () => {
  // Given
  const machine = new MachineChecks(Testing.tempFolder(), false);
  await machine.run();

  // When
  const results = await machine.run();

  // Then
  assert.deepEqual(problemsIn(results), [
    ['process', undefined],
    ['disk', undefined],
  ]);
});
