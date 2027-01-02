// Tests for the hashes of your skills' and plugins' folders (folderHashes.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { test } from 'node:test';
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { FolderFiles } from '../../../../../../host/src/folder-files/folderFiles.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { FolderHashes } from './folderHashes.main.ts';

// A folder of the test's own with a SKILL.md that says text.
function skillFolder(text = '# Deploy') {
  const folder = TempFolder.make();
  fs.writeFileSync(path.join(folder, 'SKILL.md'), text);
  return folder;
}

test('a folder has the hash that a copy of its files has on a host', async () => {
  // Given
  const folder = skillFolder();

  // When
  const hash = await new FolderHashes().of(folder);

  // Then
  assert.equal(hash, CopyHash.ofFiles(await FolderFiles.read(folder)));
});

test('a folder has another hash once a file in it has changed', async () => {
  // Given
  const [hashes, folder] = [new FolderHashes(), skillFolder()];
  const before = await hashes.of(folder);

  // When
  fs.writeFileSync(path.join(folder, 'SKILL.md'), '# Deploy the site');

  // Then
  assert.notEqual(await hashes.of(folder), before);
});

test("a folder's files are only read again once one of them has changed", async (t) => {
  // Given
  const [hashes, folder] = [new FolderHashes(), skillFolder()];
  const { mock } = t.mock.method(FolderFiles, 'read');
  await hashes.of(folder);

  // When
  await hashes.of(folder);

  // Then
  assert.equal(mock.callCount(), 1);
});

test('the files of one folder are read after those of another, as all of them are in memory meanwhile', async (t) => {
  // Given
  const [hashes, folders] = [new FolderHashes(), [skillFolder(), skillFolder()]];
  const steps: string[] = [];
  t.mock.method(FolderFiles, 'read', async () => {
    steps.push('begun');
    await sleep(5);
    steps.push('read');
    return [];
  });

  // When
  await Promise.all(folders.map((folder) => hashes.of(folder)));

  // Then
  assert.deepEqual(steps, ['begun', 'read', 'begun', 'read']);
});

test("a folder that can't be copied has no hash, with why, and the next has one all the same", async () => {
  // Given
  const [hashes, good, bad] = [new FolderHashes(), skillFolder(), skillFolder()];
  fs.symlinkSync(TempFolder.make(), path.join(bad, 'data'), 'junction');

  // When
  const found = await Promise.allSettled([hashes.of(bad), hashes.of(good)]);

  // Then
  const said = found.map((each) => (each.status === 'rejected' ? String(each.reason) : each.value));
  assert.deepEqual(said, ["Error: It has a link that can't be copied: data. Replace the link with what it leads to.", CopyHash.ofFiles(await FolderFiles.read(good))]);
});
