// Tests for where a commit Claude made is on the web (commitPages.main.ts), on real
// repositories in a temporary folder, with git's own settings for this computer left out.
// A remote's branch is set as git push leaves it, without a server to push to: the remote
// is added with its address on GitHub, and git's copy of its branch moved to the commit.
// npm test runs them. They're skipped where git isn't installed.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { CommitPages } from './commitPages.main.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// A folder for a test's repository, removed once the test is over, with git's settings
// for the user and the computer left out until then.
function scratch(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-commit-pages-'));
  const config = path.join(folder, 'gitconfig');
  fs.writeFileSync(config, '');
  const saved = { global: process.env.GIT_CONFIG_GLOBAL, system: process.env.GIT_CONFIG_NOSYSTEM };
  process.env.GIT_CONFIG_GLOBAL = config;
  process.env.GIT_CONFIG_NOSYSTEM = '1';
  t.after(() => {
    if (saved.global === undefined) delete process.env.GIT_CONFIG_GLOBAL;
    else process.env.GIT_CONFIG_GLOBAL = saved.global;
    if (saved.system === undefined) delete process.env.GIT_CONFIG_NOSYSTEM;
    else process.env.GIT_CONFIG_NOSYSTEM = saved.system;
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  });
  return folder;
}

// Runs git in cwd as a test's own user would, and gives what it printed, trimmed. When git
// fails, it throws, with what git said.
function git(cwd: string, ...args: string[]) {
  const identity = { GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@test', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@test' };
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...identity }, stdio: 'pipe' }).trim();
}

// A repository with one commit in a test's folder: the repository's folder, and the
// commit's full hash.
function repository(t: TestContext) {
  const folder = path.join(scratch(t), 'webapp');
  fs.mkdirSync(folder);
  git(folder, 'init', '--quiet');
  fs.writeFileSync(path.join(folder, 'notes.txt'), 'one\n');
  git(folder, 'add', '--all');
  git(folder, 'commit', '--quiet', '-m', 'First');
  return { folder, hash: git(folder, 'rev-parse', 'HEAD') };
}

// Has the repository in folder a remote named name at address, whose branch main holds
// the commit with the hash hash, as pushing it there would leave git's copy of that branch.
function pushed(folder: string, name: string, address: string, hash: string) {
  git(folder, 'remote', 'add', name, address);
  git(folder, 'update-ref', `refs/remotes/${name}/main`, hash);
}

test("a commit that no remote's branch holds isn't pushed yet", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);
  git(folder, 'remote', 'add', 'origin', 'https://github.com/acme/webapp.git');

  // When
  const page = await CommitPages.find(hash.slice(0, 7), [folder]);

  // Then
  assert.deepEqual(page, { unavailable: 'not-pushed' });
});

test("a commit that origin's branch holds opens on GitHub, by its full hash", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);
  pushed(folder, 'origin', 'https://github.com/acme/webapp.git', hash);

  // When
  const page = await CommitPages.find(hash.slice(0, 7), [folder]);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${hash}`, onGitHub: true });
});

test('a commit that two remotes hold opens on origin', { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);
  pushed(folder, 'fork', 'git@github.com:someone/webapp.git', hash);
  pushed(folder, 'origin', 'git@github.com:acme/webapp.git', hash);

  // When
  const page = await CommitPages.find(hash, [folder]);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${hash}`, onGitHub: true });
});

test('a commit that only a remote other than origin holds opens on that one', { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);
  git(folder, 'remote', 'add', 'origin', 'git@github.com:acme/webapp.git');
  pushed(folder, 'fork', 'git@github.com:someone/webapp.git', hash);

  // When
  const page = await CommitPages.find(hash, [folder]);

  // Then
  assert.deepEqual(page, { url: `https://github.com/someone/webapp/commit/${hash}`, onGitHub: true });
});

test('a commit in a repository with no remote has nowhere to open', { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);

  // When
  const page = await CommitPages.find(hash, [folder]);

  // Then
  assert.deepEqual(page, { unavailable: 'no-remote' });
});

test("a commit git doesn't have isn't found", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder } = repository(t);
  git(folder, 'remote', 'add', 'origin', 'https://github.com/acme/webapp.git');

  // When
  const page = await CommitPages.find('0123456789abcdef0123456789abcdef01234567', [folder]);

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test("a folder that's gone, such as a worktree since removed, is passed over for the next", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);
  pushed(folder, 'origin', 'https://github.com/acme/webapp.git', hash);
  const gone = path.join(path.dirname(folder), 'gone');

  // When
  const page = await CommitPages.find(hash, [gone, folder]);

  // Then
  assert.deepEqual(page, { url: `https://github.com/acme/webapp/commit/${hash}`, onGitHub: true });
});

test("with none of its folders there, the commit isn't found", { skip: !HAS_GIT }, async (t) => {
  // Given
  const gone = path.join(scratch(t), 'gone');

  // When
  const page = await CommitPages.find('3f2a9c1', [gone]);

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});
