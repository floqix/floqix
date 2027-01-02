// Tests for a version of a skill or a plugin in the copies folder (storedCopy.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { CacheFolder } from '../../cache-folder/cacheFolder.ts';
import { CopyHash } from '../../copy-hash/copyHash.ts';
import type { CopiedFile } from '../../protocol/interfaces/CopiedFile.ts';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { StoredCopy } from './storedCopy.ts';

// A file of a copy, at its path (at), with text in it.
function file(at: string, text = ''): CopiedFile {
  return { path: at, data: Buffer.from(text).toString('base64'), executable: false };
}

const FILES = [file('SKILL.md', '# Deploy'), file('scripts/run.sh', '#!/bin/sh')];

// The copy of the skill deploy with files, in a folder of the test's own, before it's written.
function copyOf(files: CopiedFile[]) {
  return new StoredCopy(new CacheFolder(TempFolder.make()), { name: 'deploy', hash: CopyHash.ofFiles(files) });
}

// The same, written.
async function written(files = FILES) {
  const copy = copyOf(files);
  await copy.write(files);
  return copy;
}

test('a copy is there, and as it was written, once it has been', async () => {
  // Given
  const copy = copyOf(FILES);
  const before = { isThere: copy.isThere(), isIntact: await copy.isIntact() };

  // When
  await copy.write(FILES);

  // Then
  const after = { isThere: copy.isThere(), isIntact: await copy.isIntact() };
  assert.deepEqual({ before, after }, { before: { isThere: false, isIntact: false }, after: { isThere: true, isIntact: true } });
});

test('a copy has its files, in a folder by its name', async () => {
  // Given
  const copy = copyOf(FILES);

  // When
  await copy.write(FILES);

  // Then
  const texts = ['SKILL.md', 'scripts/run.sh'].map((each) => fs.readFileSync(path.join(copy.folder, each), 'utf8'));
  assert.deepEqual({ name: path.basename(copy.folder), texts }, { name: 'deploy', texts: ['# Deploy', '#!/bin/sh'] });
});

test('a copy with a file that was changed is not as it was written', async () => {
  // Given
  const copy = await written();

  // When
  fs.appendFileSync(path.join(copy.folder, 'SKILL.md'), ' by hand');

  // Then
  assert.equal(await copy.isIntact(), false);
});

test('a copy that lacks a file is not as it was written', async () => {
  // Given
  const copy = await written();

  // When
  fs.rmSync(path.join(copy.folder, 'scripts'), { recursive: true });

  // Then
  assert.equal(await copy.isIntact(), false);
});

test('a copy is still as it was written once a script of it has left more in its folder', async () => {
  // Given
  const copy = await written();

  // When
  fs.mkdirSync(path.join(copy.folder, 'node_modules', 'left-pad'), { recursive: true });
  fs.writeFileSync(path.join(copy.folder, 'node_modules', 'left-pad', 'index.js'), '');

  // Then
  assert.equal(await copy.isIntact(), true);
});

test('a copy written again is as it was before it was changed', async () => {
  // Given
  const copy = await written();
  fs.writeFileSync(path.join(copy.folder, 'SKILL.md'), 'changed');
  fs.writeFileSync(path.join(copy.folder, 'notes.md'), 'added');

  // When
  await copy.write(FILES);

  // Then
  const names = fs.readdirSync(copy.folder).sort();
  assert.deepEqual({ isIntact: await copy.isIntact(), names }, { isIntact: true, names: ['SKILL.md', 'scripts'] });
});

test('another version of a copy has a folder of its own', async () => {
  // Given
  const versions = new CacheFolder(TempFolder.make());
  const newer = [file('SKILL.md', '# Deploy, again')];

  // When
  const copies = [FILES, newer].map((files) => new StoredCopy(versions, { name: 'deploy', hash: CopyHash.ofFiles(files) }));

  // Then
  assert.notEqual(copies[0].folder, copies[1].folder);
});
