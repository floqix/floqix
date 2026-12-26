import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../../testing.ts';
import { MemoryCheck } from './memoryCheck.ts';

const MB = 2 ** 20;

// The folder of a container's control group, where Linux says that it may have max bytes of
// memory, or max when it has no limit, and uses current, files of them for files it has read.
function controlGroup(max: number | 'max', current: number, files: number) {
  const folder = Testing.tempFolder();
  fs.writeFileSync(path.join(folder, 'memory.max'), `${max}\n`);
  fs.writeFileSync(path.join(folder, 'memory.current'), `${current}\n`);
  fs.writeFileSync(path.join(folder, 'memory.stat'), `anon ${current - files}\nfile ${files}\ninactive_file ${files}\nactive_file 0\n`);
  return folder;
}

test('passes when enough memory is left', async () => {
  // Given
  const check = new MemoryCheck(1, controlGroup('max', 0, 0));

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, []);
});

test('fails when the machine has too little left', async () => {
  // Given
  // More than any machine has.
  const check = new MemoryCheck(2 ** 80, controlGroup('max', 0, 0));

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'memory', why: `under ${2 ** 60} MB of memory is left` }]);
});

test('fails when too little is left of the container’s limit', async () => {
  // Given
  const check = new MemoryCheck(MB, controlGroup(100 * MB, 99.5 * MB, 0));

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'memory', why: 'under 1 MB of memory is left' }]);
});

test('counts what Linux keeps of files as left', async () => {
  // Given
  const check = new MemoryCheck(MB, controlGroup(100 * MB, 99.5 * MB, 50 * MB));

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, []);
});

test('checks only the machine’s memory where there’s no control group', async () => {
  // Given
  const check = new MemoryCheck(1, path.join(Testing.tempFolder(), 'missing'));

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, []);
});
