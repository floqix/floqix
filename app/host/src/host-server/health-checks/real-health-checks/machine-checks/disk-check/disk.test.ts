import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../../../../test-helpers/tempFolder.ts';
import { Disk } from './disk.ts';

test('is as big as its file system says', async () => {
  // Given
  const folder = TempFolder.make();
  const { blocks, frsize } = fs.statfsSync(folder);

  // When
  const disk = await Disk.of(folder);

  // Then
  assert.equal(disk?.total, blocks * frsize);
});

test('counts what’s free in the file system’s own blocks, not in the size it’s best written in', async (t) => {
  // Given
  t.mock.method(fs.promises, 'statfs', async () => ({ type: 0, bsize: 2 ** 20, frsize: 4096, blocks: 1000, bfree: 600, bavail: 500, files: 200, ffree: 50 }));

  // When
  const disk = await Disk.of('/workspace');

  // Then
  assert.deepEqual({ ...disk }, { folder: '/workspace', free: 500 * 4096, total: 1000 * 4096, freeInodes: 0.25 });
});

test('never runs out of inodes where it has none', async (t) => {
  // Given
  t.mock.method(fs.promises, 'statfs', async () => ({ type: 0, bsize: 4096, frsize: 4096, blocks: 1000, bfree: 500, bavail: 500, files: 0, ffree: 0 }));

  // When
  const disk = await Disk.of('C:\\');

  // Then
  assert.equal(disk?.freeInodes, 1);
});

test('is none for a folder that isn’t there yet, as claude’s own before it first runs', async () => {
  // Given
  const missing = path.join(TempFolder.make(), 'missing');

  // When
  const disk = await Disk.of(missing);

  // Then
  assert.equal(disk, undefined);
});

test('is none where the file system doesn’t say how big it is', async (t) => {
  // Given
  t.mock.method(fs.promises, 'statfs', async () => ({ type: 0, bsize: 4096, frsize: 4096, blocks: 0, bfree: 0, bavail: 0, files: 0, ffree: 0 }));

  // When
  const disk = await Disk.of('/mnt/share');

  // Then
  assert.equal(disk, undefined);
});

test('says why it can’t be read', async (t) => {
  // Given
  t.mock.method(fs.promises, 'statfs', async () => {
    throw Object.assign(new Error('EIO: i/o error, statfs'), { code: 'EIO' });
  });

  // When
  const reading = Disk.of('/home/claude');

  // Then
  await assert.rejects(reading, { message: "couldn't read how much is free in /home/claude: EIO" });
});
