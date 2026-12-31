// Tests for AppFolders (appFolders.ts), with what the app's tests show only while the machine is
// busy: that a test's folders are deleted though something works on in them once it has ended, and
// that their files can be read while the app deletes some of them.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { test } from 'node:test';
import { AppFolders } from './appFolders.ts';

// How long a process works on in a test's folders, in ms, which is longer than Chromium's helpers
// have been seen to once the app has quit.
const WORKS_ON_MS = 12_000;

test("a test's folders are deleted once a process that works on in them has ended", async (t) => {
  // Given
  const roots: string[] = [];

  // When
  await t.test('a test that leaves a process at work in its folders', async (leaving) => {
    const folders = AppFolders.make(leaving);
    roots.push(folders.root);
    const program = spawn(process.execPath, ['-e', `console.log('at work'); setTimeout(() => {}, ${WORKS_ON_MS})`], { cwd: folders.start });
    t.after(() => program.kill());
    await once(program.stdout, 'data');
  });

  // Then
  assert.deepEqual(
    roots.filter((root) => fs.existsSync(root)),
    [],
  );
});

test('a file that goes while the files of its folder are read is none of them', (t) => {
  // Given
  const folders = AppFolders.make(t);
  const going = folders.write(['garden', 'beds.txt'], 'Carrots\n');
  folders.write(['garden', 'shed.txt'], 'A spade\n');
  const { readFileSync } = fs;
  t.mock.method(fs, 'readFileSync', (file: string, encoding: BufferEncoding) => {
    fs.rmSync(going, { force: true });
    return readFileSync(file, encoding);
  });

  // When
  const files = folders.files('garden');

  // Then
  assert.deepEqual(files, { 'shed.txt': 'A spade\n' });
});
