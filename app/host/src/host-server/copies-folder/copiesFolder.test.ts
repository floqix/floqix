// Tests for the copies of your skills and plugins on a host (copiesFolder.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { CopyHash } from '../../copy-hash/copyHash.ts';
import type { CopiedFile } from '../../protocol/interfaces/CopiedFile.ts';
import type { CopyVersion } from '../../protocol/interfaces/CopyVersion.ts';
import type { FolderCopy } from '../../protocol/interfaces/FolderCopy.ts';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { CopiesFolder } from './copiesFolder.ts';

const WINDOWS = process.platform === 'win32';

// A file of a copy, at its path (at), with text in it.
function file(at: string, text = ''): CopiedFile {
  return { path: at, data: Buffer.from(text).toString('base64'), executable: false };
}

// The skill or the plugin called name, with text in its SKILL.md.
function copyOf(name: string, text = name): FolderCopy {
  return { name, files: [file('SKILL.md', text)] };
}

// The version that copy is.
function versionOf({ name, files }: FolderCopy): CopyVersion {
  return { name, hash: CopyHash.ofFiles(files) };
}

// The folder of copies at root, once it has copies.
async function folderWith(root: string, ...copies: FolderCopy[]) {
  const folder = new CopiesFolder(root);
  for (const copy of copies) await folder.write(copy);
  return folder;
}

// The folders that args give claude with flag.
function given(args: string[], flag: string) {
  return args.filter((_, index) => args[index - 1] === flag);
}

// What claude reads in the SKILL.md of each skill that it finds with args, by the skill's name: it looks
// in the .claude/skills of each folder that it's given with --add-dir.
function skillsFound(args: string[]) {
  const folders = given(args, '--add-dir').map((folder) => path.join(folder, '.claude', 'skills'));
  const skills = folders.filter((folder) => fs.existsSync(folder)).flatMap((folder) => fs.readdirSync(folder).map((name) => path.join(folder, name)));
  return Object.fromEntries(skills.map((skill) => [path.basename(skill), fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8')]));
}

// Has the folders in folder, the versions of copies or the links to them, last used days ago.
function lastUsed(folder: string, days: number) {
  const then = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  for (const name of fs.readdirSync(folder)) fs.utimesSync(path.join(folder, name), then, then);
}

test('a copy is missing until it has been written', async () => {
  // Given
  const folder = new CopiesFolder(path.join(TempFolder.make(), 'copies'));
  const [deploy, lint] = [copyOf('deploy'), copyOf('lint@acme')];
  await folder.write(deploy);

  // When
  const missing = await folder.missing([deploy, lint].map(versionOf));

  // Then
  assert.deepEqual(missing, [versionOf(lint)]);
});

test('a copy is missing once yours has changed, or once it has been changed on the host', async () => {
  // Given
  const root = TempFolder.make();
  const folder = await folderWith(root, copyOf('deploy'), copyOf('review'));
  const changed = folder.argsToLoad([], [versionOf(copyOf('review'))])[1];
  fs.appendFileSync(path.join(changed, 'SKILL.md'), ' by hand');

  // When
  const missing = await folder.missing([copyOf('deploy', 'deploy, again'), copyOf('review')].map(versionOf));

  // Then
  assert.deepEqual(missing, [copyOf('deploy', 'deploy, again'), copyOf('review')].map(versionOf));
});

test('claude finds the skills that it is to load, as they are now, and is given the plugins', async () => {
  // Given
  const root = TempFolder.make();
  const [deploy, lint] = [copyOf('deploy', 'deploy, again'), copyOf('lint@acme')];
  const folder = await folderWith(root, copyOf('deploy'), deploy, copyOf('review'), lint);

  // When
  const args = folder.argsToLoad([versionOf(deploy)], [versionOf(lint)]);

  // Then
  const plugins = given(args, '--plugin-dir').map((plugin) => [path.basename(plugin), fs.readFileSync(path.join(plugin, 'SKILL.md'), 'utf8')]);
  assert.deepEqual({ skills: skillsFound(args), plugins }, { skills: { deploy: 'deploy, again' }, plugins: [['lint@acme', 'lint@acme']] });
});

test('claude may read the files that come with a skill, wherever its links lead', async () => {
  // Given
  const root = TempFolder.make();
  const folder = await folderWith(root, copyOf('deploy'));

  // When
  const args = folder.argsToLoad([versionOf(copyOf('deploy'))], []);

  // Then
  assert.equal(given(args, '--add-dir')[1], root);
});

test('claude is given nothing for a copy that is not there, nor when there is nothing to load', async () => {
  // Given
  const folder = await folderWith(TempFolder.make(), copyOf('deploy'));

  // When
  const args = [folder.argsToLoad([versionOf(copyOf('gone'))], [versionOf(copyOf('gone@acme'))]), folder.argsToLoad([], [])];

  // Then
  assert.deepEqual(args, [[], []]);
});

test('a copy can be written twice at the same time, as when two claudes start', async () => {
  // Given
  const folder = new CopiesFolder(TempFolder.make());

  // When
  await Promise.all([folder.write(copyOf('deploy')), folder.write(copyOf('deploy')), folder.write(copyOf('review'))]);

  // Then
  assert.deepEqual(await folder.missing([copyOf('deploy'), copyOf('review')].map(versionOf)), []);
});

test("a copy with a file outside its own folder is refused, and isn't there", async () => {
  // Given
  const root = TempFolder.make();
  const folder = new CopiesFolder(path.join(root, 'copies'));
  const copy = { name: 'deploy', files: [file('SKILL.md'), file('../../../escaped.md')] };

  // When
  const problem = await folder.write(copy).catch((error: Error) => error.message);

  // Then
  const result = { problem, escaped: fs.existsSync(path.join(root, 'escaped.md')), missing: (await folder.missing([versionOf(copy)])).length };
  assert.deepEqual(result, { problem: `A copy can't have a file at "../../../escaped.md".`, escaped: false, missing: 1 });
});

test('the folder says not to modify it', async () => {
  // Given
  const root = path.join(TempFolder.make(), 'copies');

  // When
  await folderWith(root, copyOf('deploy'));

  // Then
  assert.match(fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8'), /^# DO NOT modify this directory\n\nFloqix updates it automatically, and any changes made here will be overwritten\.\n/);
});

test('only the user can open the folder', { skip: WINDOWS && 'Windows has no such modes' }, async () => {
  // Given
  const root = path.join(TempFolder.make(), 'copies');

  // When
  await folderWith(root, copyOf('deploy'));

  // Then
  assert.equal(fs.statSync(root).mode & 0o777, 0o700);
});

test('copies that no claude has started with for more than 30 days are deleted, with the links to them', async () => {
  // Given
  const root = TempFolder.make();
  const [deploy, review] = [copyOf('deploy'), copyOf('review')];
  const folder = await folderWith(root, deploy, review);
  for (const skill of [deploy, review]) folder.argsToLoad([versionOf(skill)], []);
  for (const used of ['versions', 'links']) lastUsed(path.join(root, used), 31);
  folder.argsToLoad([versionOf(review)], []);

  // When
  await folder.deleteUnused();

  // Then
  const left = { missing: await folder.missing([deploy, review].map(versionOf)), links: fs.readdirSync(path.join(root, 'links')).length };
  assert.deepEqual(left, { missing: [versionOf(deploy)], links: 1 });
});

test('copies that a claude started with in the last 30 days stay', async () => {
  // Given
  const root = TempFolder.make();
  const folder = await folderWith(root, copyOf('deploy'));
  lastUsed(path.join(root, 'versions'), 29);

  // When
  await folder.deleteUnused();

  // Then
  assert.deepEqual(await folder.missing([versionOf(copyOf('deploy'))]), []);
});

test('deleting what is unused makes nothing where there are no copies', async () => {
  // Given
  const root = path.join(TempFolder.make(), 'copies');

  // When
  await new CopiesFolder(root).deleteUnused();

  // Then
  assert.equal(fs.existsSync(root), false);
});
