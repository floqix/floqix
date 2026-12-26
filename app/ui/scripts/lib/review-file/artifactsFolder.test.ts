// Tests for the folder that keeps the pages Claude makes for the user to look at
// (artifactsFolder.ts), on a real repository in a temporary folder. npm test runs them.
// They're skipped where git isn't installed.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ArtifactsFolder } from './artifactsFolder.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// The main checkout of a repository with one commit, in a temporary folder that's removed
// once the test is over.
function repository(t: TestContext) {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-artifacts-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  const main = path.join(root, 'project');
  fs.mkdirSync(main);
  git(main, 'init', '--quiet');
  git(main, '-c', 'user.name=Test', '-c', 'user.email=test@test', 'commit', '--quiet', '--allow-empty', '--no-gpg-sign', '-m', 'Start');
  return main;
}

function git(folder: string, ...args: string[]) {
  execFileSync('git', args, { cwd: folder, stdio: 'pipe' });
}

test("in a worktree, it's the main checkout's, which the worktree leaves behind as it goes", { skip: !HAS_GIT }, (t) => {
  // Given
  const main = repository(t);
  const worktree = path.join(main, '.claude', 'worktrees', 'pricing-page');
  git(main, 'worktree', 'add', '--quiet', worktree);

  // When
  const folder = ArtifactsFolder.of(worktree);

  // Then
  assert.equal(folder, path.join(main, '.artifacts'));
});

test("in a folder of the main checkout, it's at the checkout's root", { skip: !HAS_GIT }, (t) => {
  // Given
  const main = repository(t);
  const inside = path.join(main, 'ui');
  fs.mkdirSync(inside);

  // When
  const folder = ArtifactsFolder.of(inside);

  // Then
  assert.equal(folder, path.join(main, '.artifacts'));
});
