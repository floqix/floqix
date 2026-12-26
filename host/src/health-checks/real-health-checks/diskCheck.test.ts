import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../../testing.ts';
import { DiskCheck } from './diskCheck.ts';

test('passes where there’s room and a file can be written', async () => {
  // Given
  const folder = Testing.tempFolder();
  const check = new DiskCheck([folder], [folder], 1);

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, []);
});

test('leaves no file behind', async () => {
  // Given
  const folder = Testing.tempFolder();

  // When
  await new DiskCheck([folder], [folder], 1).problems();

  // Then
  assert.deepEqual(fs.readdirSync(folder), []);
});

test('fails when too little is free', async () => {
  // Given
  const folder = Testing.tempFolder();
  // More than any disk has.
  const check = new DiskCheck([folder], [], 2 ** 80);

  // When
  const problems = await check.problems();

  // Then
  assert.deepEqual(problems, [{ check: 'disk', why: `under ${2 ** 60} MB is free in ${folder}` }]);
});

test('fails where a file can’t be written', async () => {
  // Given
  const missing = path.join(Testing.tempFolder(), 'missing');

  // When
  const problems = await new DiskCheck([], [missing], 1).problems();

  // Then
  assert.deepEqual(problems, [{ check: 'disk', why: `couldn't write a file in ${missing}: ENOENT` }]);
});

test('passes for a folder that isn’t there yet, as claude’s own before it first runs', async () => {
  // Given
  const missing = path.join(Testing.tempFolder(), 'missing');

  // When
  const problems = await new DiskCheck([missing], [], 1).problems();

  // Then
  assert.deepEqual(problems, []);
});
