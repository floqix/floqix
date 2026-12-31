// Tests for reading the files of a skill's or a plugin's folder, to copy them
// (folderFiles.main.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../../../../../../../host/src/testing.ts';
import { FolderFiles } from './folderFiles.main.ts';

const WINDOWS = process.platform === 'win32';

// A folder of the test's own with files, each its path and what's in it.
function folderWith(...files: [string, string][]) {
  const folder = path.join(Testing.tempFolder(), 'deploy');
  fs.mkdirSync(folder);
  for (const [file, text] of files) {
    fs.mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    fs.writeFileSync(path.join(folder, file), text);
  }
  return folder;
}

test('a folder is read with the files in its folders, a script as a program', async () => {
  // Given
  const folder = folderWith(['SKILL.md', '# Deploy'], ['scripts/run.sh', '#!/bin/sh']);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  const expected = [
    { path: 'SKILL.md', data: Buffer.from('# Deploy').toString('base64'), executable: false },
    { path: 'scripts/run.sh', data: Buffer.from('#!/bin/sh').toString('base64'), executable: true },
  ];
  // Systems list a folder in different orders.
  assert.deepEqual(files.toSorted((a, b) => (a.path < b.path ? -1 : 1)), expected);
});

test("git's own folder, or file, is left out", async () => {
  // Given
  const folder = folderWith(['SKILL.md', ''], ['.gitignore', ''], ['.git/HEAD', ''], ['vendored/.git', 'gitdir: ..']);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  assert.deepEqual(files.map((file) => file.path).sort(), ['.gitignore', 'SKILL.md']);
});

test("the copies that Floqix keeps in a project are left out, as a skill's folder can be a project too", async () => {
  // Given
  const folder = folderWith(['SKILL.md', ''], ['.floqix/.mcp.json', '{}'], ['.floqix/skills/pdf/SKILL.md', ''], ['examples/site/.floqix/CLAUDE.md', '']);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  assert.deepEqual(
    files.map((file) => file.path),
    ['SKILL.md'],
  );
});

test('the worktrees that Claude Code makes in a project are left out, but not another folder called that', async () => {
  // Given
  const folder = folderWith(['SKILL.md', ''], ['.claude/settings.json', '{}'], ['.claude/worktrees/fix/SKILL.md', ''], ['docs/worktrees/list.md', '']);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  assert.deepEqual(files.map((file) => file.path).sort(), ['.claude/settings.json', 'SKILL.md', 'docs/worktrees/list.md']);
});

test('a folder reached through a link is read where it leads', async () => {
  // Given
  const link = path.join(Testing.tempFolder(), 'deploy');
  fs.symlinkSync(folderWith(['SKILL.md', '']), link, 'junction');

  // When
  const files = await FolderFiles.read(link);

  // Then
  assert.deepEqual(
    files.map((file) => file.path),
    ['SKILL.md'],
  );
});

test('a link to a folder elsewhere is refused, rather than copy what it leads to', async () => {
  // Given
  const folder = folderWith(['SKILL.md', '']);
  fs.symlinkSync(folderWith(['id_ed25519', 'secret']), path.join(folder, 'keys'), 'junction');

  // When
  const reading = FolderFiles.read(folder);

  // Then
  await assert.rejects(reading, /^Error: keys is a link that can't be copied/);
});

test('a link to a file is read as that file in the folder, and refused outside it', { skip: WINDOWS && 'links to files need rights on Windows' }, async () => {
  // Given
  const inside = folderWith(['SKILL.md', '# Deploy']);
  fs.symlinkSync('SKILL.md', path.join(inside, 'AGENTS.md'));
  const outside = folderWith(['SKILL.md', '# Deploy']);
  fs.symlinkSync(path.join(folderWith(['id_ed25519', 'secret']), 'id_ed25519'), path.join(outside, 'AGENTS.md'));

  // When
  const read = await Promise.all([inside, outside].map((folder) => FolderFiles.read(folder).then((files) => files.length, String)));

  // Then
  assert.deepEqual(read, [2, "Error: AGENTS.md is a link that can't be copied. Put the file itself in its place."]);
});

test('files of more than 20 MB are refused', async () => {
  // Given
  const folder = folderWith(['SKILL.md', '# Deploy']);
  fs.writeFileSync(path.join(folder, 'model.bin'), Buffer.alloc(20 * 1024 * 1024));

  // When
  const reading = FolderFiles.read(folder);

  // Then
  await assert.rejects(reading, /more than 20 MB/);
});
