import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Testing } from '../../testing.ts';
import { DiskCheck } from './diskCheck.ts';

const GB = 2 ** 30;

// Has each of folders be on a disk of its own in the test t, 100 GB big, with that many bytes free
// and all of its inodes, but for the share that inodes gives.
function mockDisks(t: TestContext, folders: Map<string, number>, inodes = new Map<string, number>()) {
  t.mock.method(fs.promises, 'statfs', async (folder: string) => {
    const free = folders.get(folder);
    return { type: 0, bsize: 1, frsize: 1, blocks: 100 * GB, bfree: free, bavail: free, files: 1000, ffree: 1000 * (inodes.get(folder) ?? 1) };
  });
}

test('passes where there’s room and a file can be written', async () => {
  // Given
  const folder = Testing.tempFolder();
  const check = new DiskCheck([folder], [folder], 1);

  // When
  const [{ problem }] = await check.run();

  // Then
  assert.equal(problem, undefined);
});

test('says how much is free on the disk with the least', async (t) => {
  // Given
  mockDisks(
    t,
    new Map([
      ['/home', 40 * GB],
      ['/data', 5 * GB],
      ['/config', 30 * GB],
    ]),
  );
  const check = new DiskCheck(['/home', '/data', '/config'], []);

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'disk', folder: '/data', free: 5 * GB, total: 100 * GB }]);
});

test('leaves no file behind', async () => {
  // Given
  const folder = Testing.tempFolder();

  // When
  await new DiskCheck([folder], [folder], 1).run();

  // Then
  assert.deepEqual(fs.readdirSync(folder), []);
});

test('fails when under 1 GB is free', async (t) => {
  // Given
  mockDisks(
    t,
    new Map([
      ['/home', 40 * GB],
      ['/data', GB - 1],
    ]),
  );
  const check = new DiskCheck(['/home', '/data'], []);

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'disk', folder: '/data', free: GB - 1, total: 100 * GB, problem: 'low-space', why: 'under 1024 MB is free in /data' }]);
});

test('fails when under 1% of the inodes are free, on any of the disks', async (t) => {
  // Given
  mockDisks(
    t,
    new Map([
      ['/home', 40 * GB],
      ['/data', 5 * GB],
    ]),
    new Map([['/home', 0.005]]),
  );
  const check = new DiskCheck(['/home', '/data'], []);

  // When
  const results = await check.run();

  // Then
  assert.deepEqual(results, [{ check: 'disk', folder: '/home', free: 40 * GB, total: 100 * GB, problem: 'low-inodes', why: 'under 1% of the inodes are free in /home' }]);
});

test('fails where a file can’t be written', async () => {
  // Given
  const missing = path.join(Testing.tempFolder(), 'missing');

  // When
  const results = await new DiskCheck([], [missing], 1).run();

  // Then
  assert.deepEqual(results, [{ check: 'disk', problem: 'not-working', why: `couldn't write a file in ${missing}: ENOENT` }]);
});

test('passes for a folder that isn’t there yet, as claude’s own before it first runs', async () => {
  // Given
  const missing = path.join(Testing.tempFolder(), 'missing');

  // When
  const results = await new DiskCheck([missing], [], 1).run();

  // Then
  assert.deepEqual(results, [{ check: 'disk' }]);
});
