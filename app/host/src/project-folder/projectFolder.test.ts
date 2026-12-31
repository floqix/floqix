// Tests for what's at the folder a project on this host is to work in (projectFolder.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ProjectFolder } from './projectFolder.ts';
import { Testing } from '../testing.ts';

test('a folder that is there is found as a folder', async () => {
  // Given
  const folder = Testing.tempFolder();

  // When
  const found = await ProjectFolder.find(folder);

  // Then
  assert.equal(found, 'folder');
});

test('a file is found as a file, not a folder', async () => {
  // Given
  const file = path.join(Testing.tempFolder(), 'notes.txt');
  fs.writeFileSync(file, 'notes\n');

  // When
  const found = await ProjectFolder.find(file);

  // Then
  assert.equal(found, 'file');
});

test("a folder that isn't there is found as nothing", async () => {
  // Given
  const folder = path.join(Testing.tempFolder(), 'gone');

  // When
  const found = await ProjectFolder.find(folder);

  // Then
  assert.equal(found, 'nothing');
});
