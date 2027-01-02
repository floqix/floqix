import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../test-helpers/tempFolder.ts';
import { MemoryCheck } from './memoryCheck.ts';

const MB = 2 ** 20;
const GB = 2 ** 30;

// The folder of a container's control group, where Linux says that it may have max bytes of
// memory, or max when it has no limit, and uses current, files of them for files it has read.
function controlGroup(max: string, current: number, files: number) {
  const folder = TempFolder.make();
  fs.writeFileSync(path.join(folder, 'memory.max'), `${max}\n`);
  fs.writeFileSync(path.join(folder, 'memory.current'), `${current}\n`);
  fs.writeFileSync(path.join(folder, 'memory.stat'), `anon ${current - files}\nfile ${files}\ninactive_file ${files}\nactive_file 0\n`);
  return folder;
}

// Has the machine have 16 GB of memory in the test t, available of it available.
function mockMachine(t: TestContext, available: number) {
  t.mock.method(os, 'totalmem', () => 16 * GB);
  t.mock.method(os, 'freemem', () => available);
}

test('says how much of the machine’s memory is available', async (t) => {
  // Given
  mockMachine(t, 9 * GB);
  const check = new MemoryCheck(256 * MB, controlGroup('max', 0, 0));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: 9 * GB, total: 16 * GB }]);
});

test('fails when the machine has too little left', async (t) => {
  // Given
  mockMachine(t, 100 * MB);
  const check = new MemoryCheck(256 * MB, controlGroup('max', 0, 0));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: 100 * MB, total: 16 * GB, problem: 'low-memory', why: 'under 256 MB of memory is left' }]);
});

test('says how much is left of the container’s limit, when that’s less', async (t) => {
  // Given
  mockMachine(t, 9 * GB);
  const check = new MemoryCheck(256 * MB, controlGroup(String(4 * GB), 3 * GB, 0));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: GB, total: 4 * GB }]);
});

test('goes by the machine when it has less left than the container’s limit', async (t) => {
  // Given
  mockMachine(t, 2 * GB);
  const check = new MemoryCheck(256 * MB, controlGroup(String(4 * GB), 0, 0));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: 2 * GB, total: 16 * GB }]);
});

test('fails when too little is left of the container’s limit', async (t) => {
  // Given
  mockMachine(t, 9 * GB);
  const check = new MemoryCheck(256 * MB, controlGroup(String(GB), GB - 100 * MB, 0));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: 100 * MB, total: GB, problem: 'low-memory', why: 'under 256 MB of memory is left' }]);
});

test('counts what Linux keeps of files as left', async (t) => {
  // Given
  mockMachine(t, 9 * GB);
  const check = new MemoryCheck(256 * MB, controlGroup(String(GB), GB - 100 * MB, 500 * MB));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: 600 * MB, total: GB }]);
});

test('checks only the machine’s memory where there’s no control group', async (t) => {
  // Given
  mockMachine(t, 9 * GB);
  const check = new MemoryCheck(256 * MB, path.join(TempFolder.make(), 'missing'));

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'memory', available: 9 * GB, total: 16 * GB }]);
});
