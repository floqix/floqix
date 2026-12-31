// Tests for reading a file that Claude asks to write (textFiles.ts), from files in a temporary
// folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../testing.ts';
import { TextFiles } from './textFiles.ts';

// The path of a new file that holds contents.
function fileOf(contents: Buffer) {
  const file = path.join(Testing.tempFolder(), 'notes.txt');
  fs.writeFileSync(file, contents);
  return file;
}

test('a file is read by its absolute path, line endings and all', async () => {
  // Given
  const file = fileOf(Buffer.from('10 €\r\n12 €\n'));

  // When
  const read = await TextFiles.read(file);

  // Then
  assert.deepEqual(read, { text: '10 €\r\n12 €\n' });
});

test('a relative path is one from the folder Claude works in', async () => {
  // Given
  const folder = Testing.tempFolder();
  fs.mkdirSync(path.join(folder, 'beds'));
  fs.writeFileSync(path.join(folder, 'beds', 'notes.txt'), 'Tended.\n');

  // When
  const read = await TextFiles.read('beds/notes.txt', folder);

  // Then
  assert.deepEqual(read, { text: 'Tended.\n' });
});

test('a path that starts with ~ is one from the home folder', async (t) => {
  // Given
  const home = Testing.tempFolder();
  fs.writeFileSync(path.join(home, 'notes.txt'), 'At home.\n');
  t.mock.method(os, 'homedir', () => home);

  // When
  const read = await TextFiles.read('~/notes.txt', Testing.tempFolder());

  // Then
  assert.deepEqual(read, { text: 'At home.\n' });
});

test('a byte order mark is left out, and a file in UTF-16 read as such', async () => {
  // Given
  const files = [fileOf(Buffer.from('\uFEFFTended.')), fileOf(Buffer.from('\uFEFFTended.', 'utf16le'))];

  // When
  const read = await Promise.all(files.map((file) => TextFiles.read(file)));

  // Then
  assert.deepEqual(read, [{ text: 'Tended.' }, { text: 'Tended.' }]);
});

test("a file that isn't there isn't found", async () => {
  // Given
  const file = path.join(Testing.tempFolder(), 'gone', 'notes.txt');

  // When
  const read = await TextFiles.read(file);

  // Then
  assert.deepEqual(read, { unavailable: 'not-found' });
});

test("a folder can't be read", async () => {
  // Given
  const folder = Testing.tempFolder();

  // When
  const read = await TextFiles.read(folder);

  // Then
  assert.deepEqual(read, { unavailable: 'unreadable' });
});

test('a file over 5 MB is too big', async () => {
  // Given
  const file = fileOf(Buffer.from(''));
  fs.truncateSync(file, 5 * 1024 * 1024 + 1);

  // When
  const read = await TextFiles.read(file);

  // Then
  assert.deepEqual(read, { unavailable: 'too-big' });
});

test("a file with a NUL in it isn't text", async () => {
  // Given
  const file = fileOf(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0d]));

  // When
  const read = await TextFiles.read(file);

  // Then
  assert.deepEqual(read, { unavailable: 'not-text' });
});

test("a file on another machine isn't touched, as Windows would authenticate you there", { skip: process.platform !== 'win32' && "only Windows' paths name another machine" }, async (t) => {
  // Given
  const stat = t.mock.method(fs.promises, 'stat');

  // When
  const read = await TextFiles.read('\\\\server.invalid\\share\\notes.txt', Testing.tempFolder());

  // Then
  assert.deepEqual({ read, looks: stat.mock.callCount() }, { read: { unavailable: 'unreadable' }, looks: 0 });
});
