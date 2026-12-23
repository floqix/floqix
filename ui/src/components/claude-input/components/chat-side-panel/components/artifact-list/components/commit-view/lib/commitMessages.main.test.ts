// Tests for the whole message of a commit Claude made, as git keeps it
// (commitMessages.main.ts), on real repositories in a temporary folder, with git's own
// settings for this computer left out. npm test runs them. They're skipped where git
// isn't installed.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { CommitMessages } from './commitMessages.main.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// A message as Claude writes one: its title, a blank line, then a body of a paragraph
// wrapped at 72 characters, a list, and the trailer Claude Code adds.
const MESSAGE = [
  'Send people back where they were after signing in',
  '',
  'Signing in always landed people on the home page, as the sign-in page',
  'was opened without the address they came from.',
  '',
  '- An address on this site is followed.',
  '- An address elsewhere is ignored.',
  '',
  'Co-Authored-By: Claude <noreply@anthropic.com>',
].join('\n');

// A folder for a test's repository, removed once the test is over, with git's settings
// for the user and the computer left out until then.
function scratch(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-commit-messages-'));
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

// A repository in a test's folder with one commit, whose message is MESSAGE: the
// repository's folder, the test's folder it's in, and the commit's full hash.
function repository(t: TestContext) {
  const parent = scratch(t);
  const folder = path.join(parent, 'webapp');
  fs.mkdirSync(folder);
  git(folder, 'init', '--quiet');
  fs.writeFileSync(path.join(folder, 'notes.txt'), 'one\n');
  git(folder, 'add', '--all');
  git(folder, 'commit', '--quiet', '-m', MESSAGE);
  return { folder, parent, hash: git(folder, 'rev-parse', 'HEAD') };
}

test("a commit's whole message is read as git keeps it, by its hash cut short", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, hash } = repository(t);

  // When
  const result = await CommitMessages.read(hash.slice(0, 7), [folder]);

  // Then
  assert.deepEqual(result, { message: MESSAGE });
});

test("a commit git doesn't have isn't found", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder } = repository(t);

  // When
  const result = await CommitMessages.read('0123456789abcdef0123456789abcdef01234567', [folder]);

  // Then
  assert.deepEqual(result, { unavailable: 'not-found' });
});

test("a folder that's gone, such as a worktree since removed, is passed over for the next", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { folder, parent, hash } = repository(t);
  const gone = path.join(parent, 'removed-worktree');

  // When
  const result = await CommitMessages.read(hash, [gone, folder]);

  // Then
  assert.deepEqual(result, { message: MESSAGE });
});

test("with none of its folders there, the commit isn't found", async (t) => {
  // Given
  const gone = path.join(scratch(t), 'removed-worktree');

  // When
  const result = await CommitMessages.read('3f2a9c1', [gone]);

  // Then
  assert.deepEqual(result, { unavailable: 'not-found' });
});
