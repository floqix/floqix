// Tests for Git (git.ts): what it says of a repository's files, for a project that may be anyone's.
// What Worktrees has it do is tested there.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { Git } from './git.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;
const WINDOWS = process.platform === 'win32';

// A new repository that has a file in the folder tracked, and not the one in the folder other.
function repository() {
  const folder = fs.realpathSync.native(TempFolder.make());
  for (const name of ['tracked', 'other']) {
    fs.mkdirSync(path.join(folder, name));
    fs.writeFileSync(path.join(folder, name, 'notes.md'), name);
  }
  execFileSync('git', ['init', '--quiet'], { cwd: folder });
  execFileSync('git', ['add', 'tracked'], { cwd: folder, stdio: 'ignore' });
  return folder;
}

// Has the environment variable called name be value, or unset without one, until the test t ends.
function setVariable(t: TestContext, name: string, value?: string) {
  const before = process.env[name];
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
  t.after(() => {
    if (before === undefined) delete process.env[name];
    else process.env[name] = before;
  });
}

test('a repository tracks the folders that it has a file in, however their names are written', { skip: !HAS_GIT }, async () => {
  // Given
  const folder = repository();

  // When
  const tracked = await Promise.all(['tracked', 'TRACKED', 'other', 'gone'].map((name) => Git.tracks(folder, name)));

  // Then
  assert.deepEqual(tracked, [true, true, false, false]);
});

test('in a folder of the repository, the name is looked for in that folder', { skip: !HAS_GIT }, async () => {
  // Given
  const folder = repository();

  // When
  const tracked = await Git.tracks(path.join(folder, 'tracked'), 'notes.md');

  // Then
  assert.equal(tracked, true);
});

test('where there is no repository, or no folder, nothing is tracked', async () => {
  // Given
  const folder = TempFolder.make();

  // When
  const tracked = await Promise.all([folder, path.join(folder, 'gone')].map((each) => Git.tracks(each, 'tracked')));

  // Then
  assert.deepEqual(tracked, [false, false]);
});

test('a worktree whose repository is not there tracks nothing', { skip: !HAS_GIT }, async () => {
  // Given
  const folder = TempFolder.make();
  fs.writeFileSync(path.join(folder, '.git'), `gitdir: ${path.join(folder, 'gone', '.git', 'worktrees', 'fork')}\n`);

  // When
  const tracked = await Git.tracks(folder, 'tracked');

  // Then
  assert.equal(tracked, false);
});

test('a repository that another user owns says what it tracks too', { skip: !HAS_GIT }, async (t) => {
  // Given
  const folder = repository();
  // As git's own tests have it take every repository for another user's.
  setVariable(t, 'GIT_TEST_ASSUME_DIFFERENT_OWNER', '1');

  // When
  const tracked = await Git.tracks(folder, 'tracked');

  // Then
  assert.equal(tracked, true);
});

test('the program that a repository names to watch its files is not run', { skip: !HAS_GIT }, async () => {
  // Given
  const folder = repository();
  const ran = path.join(folder, 'ran.txt');
  fs.writeFileSync(path.join(folder, 'watch.sh'), `#!/bin/sh\necho ran >> "${ran.replaceAll('\\', '/')}"\n`, { mode: 0o755 });
  execFileSync('git', ['config', 'core.fsmonitor', path.join(folder, 'watch.sh').replaceAll('\\', '/')], { cwd: folder });

  // When
  await Git.tracks(folder, 'tracked');

  // Then
  assert.equal(fs.existsSync(ran), false);
});

test('a git.exe that the project brought along is not run', { skip: !HAS_GIT || (!WINDOWS && 'only Windows looks for a program in the folder it starts in') }, async (t) => {
  // Given
  const folder = repository();
  // Set, as Claude Code sets it for what it runs, it has Windows look on the PATH alone.
  setVariable(t, 'NoDefaultCurrentDirectoryInExePath');
  fs.copyFileSync(path.join(process.env.SystemRoot ?? '', 'System32', 'hostname.exe'), path.join(folder, 'git.exe'));

  // When
  const tracked = await Git.tracks(folder, 'tracked');

  // Then
  assert.equal(tracked, true);
});

test('a git that takes longer than it may is stopped', { skip: !HAS_GIT }, async () => {
  // Given
  const folder = repository();

  // When
  const waiting = Git.run(folder, ['-c', 'alias.wait=!sleep 5', 'wait'], {}, 1);

  // Then
  await assert.rejects(waiting, /exited with code null/);
});

test('a repository that git cannot read is not taken for one without the folder', { skip: !HAS_GIT }, async () => {
  // Given
  const folder = repository();
  fs.writeFileSync(path.join(folder, '.git', 'index'), 'garbage');

  // When
  const telling = Git.tracks(folder, 'tracked');

  // Then
  await assert.rejects(telling, { name: 'Error', message: /^fatal: .*index file/ });
});
