// Tests for how the chat names files (filePaths.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FilePaths } from './filePaths.ts';

test("a file in the project's folder is named by its path from there", () => {
  // Given
  // Each file, with the folder it's in.
  const files: [string, string][] = [
    ['C:\\work\\app\\src\\a.ts', 'C:\\work\\app'],
    ['/home/me/app/src/a.ts', '/home/me/app'],
    ['/home/me/app/src/a.ts', '/home/me/app/'],
  ];

  // When
  const named = files.map(([file, folder]) => FilePaths.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['src\\a.ts', 'src/a.ts', 'src/a.ts']);
});

test('the folder matches whichever slashes either path is written with', () => {
  // Given
  const files: [string, string][] = [
    ['C:/work/app/src/a.ts', 'C:\\work\\app'],
    ['C:\\work\\app\\src\\a.ts', 'C:/work/app'],
  ];

  // When
  const named = files.map(([file, folder]) => FilePaths.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['src/a.ts', 'src\\a.ts']);
});

test('a file anywhere else keeps its absolute path', () => {
  // Given
  const files: [string, string][] = [
    ['/home/me/notes.md', '/home/me/app'],
    ['/home/me/app-old/a.ts', '/home/me/app'],
    ['/home/me/App/a.ts', '/home/me/app'],
    ['/home/me/app', '/home/me/app'],
  ];

  // When
  const named = files.map(([file, folder]) => FilePaths.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['/home/me/notes.md', '/home/me/app-old/a.ts', '/home/me/App/a.ts', '/home/me/app']);
});

test('without a folder, a path stays whole', () => {
  // Given
  const files: [string, string | undefined][] = [
    ['/home/me/app/a.ts', undefined],
    ['/home/me/app/a.ts', ''],
    ['', '/home/me/app'],
  ];

  // When
  const named = files.map(([file, folder]) => FilePaths.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['/home/me/app/a.ts', '/home/me/app/a.ts', '']);
});

test("a path splits into its folders and its file's name, at either slash", () => {
  // Given
  const paths = ['src\\notes\\a.ts', '/home/me/app/a.ts', 'C:/work\\src/a.ts', 'a.ts'];

  // When
  const parts = paths.map((path) => FilePaths.splitPath(path));

  // Then
  assert.deepEqual(parts, [
    { folders: 'src\\notes\\', name: 'a.ts' },
    { folders: '/home/me/app/', name: 'a.ts' },
    { folders: 'C:/work\\src/', name: 'a.ts' },
    { folders: '', name: 'a.ts' },
  ]);
});
