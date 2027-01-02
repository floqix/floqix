// Tests for reading the files of a skill's or a plugin's folder, to copy them, and for writing them
// (folderFiles.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { FolderFiles } from './folderFiles.ts';

const WINDOWS = process.platform === 'win32';

// A folder of the test's own with files, each its path and what's in it.
function folderWith(...files: [string, string][]) {
  const folder = path.join(TempFolder.make(), 'deploy');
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

test("git's own folder, or file, is left out, and what systems and Python leave in a folder", async () => {
  // Given
  const leftBehind: [string, string][] = ['.DS_Store', 'Thumbs.db', 'scripts/desktop.ini', 'scripts/__pycache__/run.cpython-313.pyc'].map((file) => [file, '']);
  const folder = folderWith(['SKILL.md', ''], ['.gitignore', ''], ['.git/HEAD', ''], ['vendored/.git', 'gitdir: ..'], ...leftBehind);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  assert.deepEqual(files.map((file) => file.path).sort(), ['.gitignore', 'SKILL.md']);
});

test('the .floqix folder of a skill that is a project too is left out, with the tokens in it', async () => {
  // Given
  const folder = folderWith(['SKILL.md', ''], ['.floqix/.mcp.json', '{"token":"secret"}'], ['docs/site/.floqix/skills/deploy/SKILL.md', '']);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  assert.deepEqual(
    files.map((file) => file.path),
    ['SKILL.md'],
  );
});

test("what Claude Code keeps in a project's folder for you, or in an installed plugin's, is left out", async () => {
  // Given
  const kept: [string, string][] = ['.claude/worktrees/fix/SKILL.md', '.claude/settings.local.json', '.in_use/4120', '.orphaned_at'].map((file) => [file, '']);
  const folder = folderWith(['SKILL.md', ''], ['.claude/settings.json', '{}'], ['worktrees/SKILL.md', ''], ...kept);

  // When
  const files = await FolderFiles.read(folder);

  // Then
  assert.deepEqual(files.map((file) => file.path).sort(), ['.claude/settings.json', 'SKILL.md', 'worktrees/SKILL.md']);
});

test('a folder reached through a link is read where it leads', async () => {
  // Given
  const link = path.join(TempFolder.make(), 'deploy');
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
  await assert.rejects(reading, /^Error: It has a link that can't be copied: keys\./);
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
  assert.deepEqual(read, [2, "Error: It has a link that can't be copied: AGENTS.md. Replace the link with what it leads to."]);
});

test('files are written as they were read', async () => {
  // Given
  const files = await FolderFiles.read(folderWith(['SKILL.md', '# Deploy'], ['scripts/run.js', 'run()']));
  const folder = path.join(TempFolder.make(), 'deploy');

  // When
  await FolderFiles.write(folder, files);

  // Then
  const texts = ['SKILL.md', 'scripts/run.js'].map((file) => fs.readFileSync(path.join(folder, file), 'utf8'));
  assert.deepEqual(texts, ['# Deploy', 'run()']);
});

test('a script is written as a program', { skip: WINDOWS && "Windows doesn't say which files are programs" }, async () => {
  // Given
  const folder = path.join(TempFolder.make(), 'deploy');
  const files = ['run.sh', 'notes.md'].map((file) => ({ path: file, data: '', executable: file === 'run.sh' }));

  // When
  await FolderFiles.write(folder, files);

  // Then
  assert.deepEqual(files.map((file) => (fs.statSync(path.join(folder, file.path)).mode & 0o100) !== 0), [true, false]);
});

test('files are refused, all of them, when one would go outside their folder', async () => {
  // Given
  const folder = path.join(TempFolder.make(), 'deploy');
  const files = ['SKILL.md', '../escaped.md'].map((file) => ({ path: file, data: '', executable: false }));

  // When
  const problem = await FolderFiles.write(folder, files).catch((error: Error) => error.message);

  // Then
  assert.deepEqual({ problem, isThere: fs.existsSync(folder) }, { problem: 'A copy can\'t have a file at "../escaped.md".', isThere: false });
});

test('files of more than 20 MB are refused, before any is read', async () => {
  // Given
  const folder = folderWith(['SKILL.md', '# Deploy']);
  fs.writeFileSync(path.join(folder, 'model.bin'), Buffer.alloc(20 * 1024 * 1024));

  // When
  const problems = await Promise.all([FolderFiles.read(folder), FolderFiles.stamp(folder)].map((each) => each.then(String, String)));

  // Then
  const problem = 'Error: Its files come to more than 20 MB, the most Floqix copies.';
  assert.deepEqual(problems, [problem, problem]);
});

test("a folder's stamp stays as it is until one of its files changes, comes or goes", async () => {
  // Given
  const folder = folderWith(['SKILL.md', '# Deploy'], ['scripts/run.sh', 'run']);
  const stamps = [await FolderFiles.stamp(folder)];
  const stampOnce = async (change: () => void) => {
    change();
    stamps.push(await FolderFiles.stamp(folder));
  };

  // When
  await stampOnce(() => {});
  await stampOnce(() => fs.appendFileSync(path.join(folder, 'scripts', 'run.sh'), ' it'));
  await stampOnce(() => fs.writeFileSync(path.join(folder, 'notes.md'), ''));
  await stampOnce(() => fs.rmSync(path.join(folder, 'notes.md')));
  await stampOnce(() => fs.utimesSync(path.join(folder, 'SKILL.md'), 1, 1));

  // Then
  assert.deepEqual(stamps.map((stamp) => stamps.indexOf(stamp)), [0, 0, 2, 3, 2, 5]);
});

test("what's left out of a copy doesn't change its folder's stamp", async () => {
  // Given
  const folder = folderWith(['SKILL.md', '# Deploy'], ['.git/HEAD', 'main']);
  const before = await FolderFiles.stamp(folder);
  fs.writeFileSync(path.join(folder, '.git', 'HEAD'), 'another branch');

  // When
  const after = await FolderFiles.stamp(folder);

  // Then
  assert.equal(after, before);
});
