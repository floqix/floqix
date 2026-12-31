// Tests for deleting a folder (folder.ts). They pass on Node's own rmSync too, but for Electron's Node on
// Windows, which e2e/project-page.test.ts runs it on.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Folder } from './folder.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';

// A folder to delete (place), with a file in it and one in a folder in it, and a folder beside it
// that has a file too (elsewhere), for a link in place to lead to.
function twoFolders() {
  const root = TempFolder.make();
  const place = path.join(root, 'place');
  const elsewhere = path.join(root, 'elsewhere');
  fs.mkdirSync(path.join(place, 'inner'), { recursive: true });
  fs.mkdirSync(elsewhere);
  for (const file of [path.join(place, 'a.txt'), path.join(place, 'inner', 'b.txt'), path.join(elsewhere, 'mine.txt')]) fs.writeFileSync(file, file);
  return { root, place, elsewhere };
}

// Each file and folder in root, by its path there, but for what a link leads to.
function listed(root: string) {
  return fs.readdirSync(root, { recursive: true, withFileTypes: true }).map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort();
}

test('a folder goes with all that is in it', () => {
  // Given
  const { root, place } = twoFolders();

  // When
  Folder.delete(place);

  // Then
  assert.deepEqual(listed(root), ['elsewhere', 'elsewhere/mine.txt']);
});

test('a file goes, and what is beside it stays', () => {
  // Given
  const { place } = twoFolders();

  // When
  Folder.delete(path.join(place, 'a.txt'));

  // Then
  assert.deepEqual(listed(place), ['inner', 'inner/b.txt']);
});

test('a link goes, and the folder it leads to stays as it was', () => {
  // Given
  const { root, elsewhere } = twoFolders();
  fs.symlinkSync(elsewhere, path.join(root, 'link'), 'junction');

  // When
  Folder.delete(path.join(root, 'link'));

  // Then
  assert.deepEqual(listed(root), ['elsewhere', 'elsewhere/mine.txt', 'place', 'place/a.txt', 'place/inner', 'place/inner/b.txt']);
});

test('a folder goes with a link in it, and the folder that leads to stays as it was', () => {
  // Given
  const { root, place, elsewhere } = twoFolders();
  fs.symlinkSync(elsewhere, path.join(place, 'inner', 'link'), 'junction');

  // When
  Folder.delete(place);

  // Then
  assert.deepEqual(listed(root), ['elsewhere', 'elsewhere/mine.txt']);
});

test('a link that leads nowhere goes', () => {
  // Given
  const { root } = twoFolders();
  fs.symlinkSync(path.join(root, 'gone'), path.join(root, 'link'), 'junction');

  // When
  Folder.delete(path.join(root, 'link'));

  // Then
  assert.deepEqual(fs.readdirSync(root).sort(), ['elsewhere', 'place']);
});

test('where there is nothing, there is nothing to delete', () => {
  // Given
  const { root, place } = twoFolders();

  // When
  Folder.delete(path.join(place, 'gone', 'too'));

  // Then
  assert.deepEqual(listed(root), ['elsewhere', 'elsewhere/mine.txt', 'place', 'place/a.txt', 'place/inner', 'place/inner/b.txt']);
});
