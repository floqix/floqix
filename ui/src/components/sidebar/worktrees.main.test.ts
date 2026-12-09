// Tests for the git worktrees that forked sessions work in (worktrees.main.ts), on real
// repositories in a temporary folder, with git's own settings for this computer left
// out. npm test runs them. They're skipped where git isn't installed.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test, type TestContext } from 'node:test';
import { Worktrees } from './worktrees.main.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// git's settings for the user and the computer stay out of the tests, such as hooks that
// run on every checkout, or a name and email that the commit of a fork's files would
// otherwise borrow.
const saved = { global: process.env.GIT_CONFIG_GLOBAL, system: process.env.GIT_CONFIG_NOSYSTEM };
let scratch = '';
before(() => {
  scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'agentic-ide-worktrees-'));
  const config = path.join(scratch, 'gitconfig');
  fs.writeFileSync(config, '');
  process.env.GIT_CONFIG_GLOBAL = config;
  process.env.GIT_CONFIG_NOSYSTEM = '1';
});
after(() => {
  if (saved.global === undefined) delete process.env.GIT_CONFIG_GLOBAL;
  else process.env.GIT_CONFIG_GLOBAL = saved.global;
  if (saved.system === undefined) delete process.env.GIT_CONFIG_NOSYSTEM;
  else process.env.GIT_CONFIG_NOSYSTEM = saved.system;
  fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5 });
});

// Runs git in cwd as a test's own user would, and gives what it printed, without the
// line break at its end. A status line's leading space stays, as it means something.
function git(cwd: string, ...args: string[]) {
  const identity = { GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@test', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@test' };
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...identity } });
  assert.equal(result.status, 0, `git ${args.join(' ')}: ${result.stderr}`);
  return result.stdout.trimEnd();
}

function write(folder: string, name: string, text: string) {
  fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
  fs.writeFileSync(path.join(folder, name), text);
}

function read(folder: string, name: string) {
  return fs.readFileSync(path.join(folder, name), 'utf8');
}

// A folder's path as the disk spells it, to compare two ways of writing one.
function real(folder: string) {
  return fs.realpathSync.native(folder);
}

// A repository with a commit, and a session's work on top of it since: a file changed, a
// change staged, a new file, a deleted one, and one that git ignores.
function repository(t: TestContext) {
  const repo = fs.mkdtempSync(path.join(scratch, 'repo-'));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true, maxRetries: 5 }));
  git(repo, 'init', '--quiet');
  write(repo, '.gitignore', 'ignored.txt\n');
  write(repo, 'changed.txt', 'one\n');
  write(repo, 'staged.txt', 'one\n');
  write(repo, 'deleted.txt', 'one\n');
  write(repo, 'sub/inner.txt', 'one\n');
  git(repo, 'add', '--all');
  git(repo, 'commit', '--quiet', '-m', 'first');
  write(repo, 'changed.txt', 'two\n');
  write(repo, 'staged.txt', 'two\n');
  git(repo, 'add', 'staged.txt');
  write(repo, 'new.txt', 'new\n');
  fs.rmSync(path.join(repo, 'deleted.txt'));
  write(repo, 'ignored.txt', 'secret\n');
  return repo;
}

// What the forks made in a test get: their worktrees are removed after it.
async function fork(t: TestContext, source: string) {
  const made = await Worktrees.make(source);
  if (made.error !== undefined) assert.fail(made.error);
  t.after(() => Worktrees.remove(made.folder));
  return made;
}

test("a fork's worktree has the session's files as they are now, uncommitted, and the session's stay as they were", { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const status = git(repo, 'status', '--porcelain');
  const index = git(repo, 'ls-files', '--stage');

  const made = await fork(t, repo);

  assert.equal(made.from, repo);
  assert.equal(real(made.folder), real(path.join(repo, '.claude', 'worktrees', 'fork-1')));
  assert.equal(read(made.folder, 'changed.txt'), 'two\n');
  assert.equal(read(made.folder, 'staged.txt'), 'two\n');
  assert.equal(read(made.folder, 'new.txt'), 'new\n');
  assert.equal(read(made.folder, 'sub/inner.txt'), 'one\n');
  assert.equal(fs.existsSync(path.join(made.folder, 'deleted.txt')), false);
  assert.equal(fs.existsSync(path.join(made.folder, 'ignored.txt')), false);
  // On a branch of its own, at the session's commit, with the changes not committed.
  assert.equal(git(made.folder, 'rev-parse', '--abbrev-ref', 'HEAD'), 'worktree-fork-1');
  assert.equal(git(made.folder, 'rev-parse', 'HEAD'), git(repo, 'rev-parse', 'HEAD'));
  assert.deepEqual(git(made.folder, 'status', '--porcelain').split('\n').sort(), [' D deleted.txt', ' M changed.txt', ' M staged.txt', '?? new.txt']);
  // The session's files, index and stash are as they were, and the fork isn't among its
  // files.
  assert.equal(git(repo, 'status', '--porcelain'), status);
  assert.equal(git(repo, 'ls-files', '--stage'), index);
  assert.equal(git(repo, 'stash', 'list'), '');
});

test("changes in a fork's worktree don't reach the session's folder, nor the other way", { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const made = await fork(t, repo);
  write(made.folder, 'changed.txt', 'the fork\n');
  write(repo, 'new.txt', 'the session\n');
  assert.equal(read(repo, 'changed.txt'), 'two\n');
  assert.equal(read(made.folder, 'new.txt'), 'new\n');
});

test('a session in a folder inside the repository forks into the same folder in the worktree', { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const made = await fork(t, path.join(repo, 'sub'));
  assert.equal(real(made.folder), real(path.join(repo, '.claude', 'worktrees', 'fork-1', 'sub')));
  assert.equal(read(made.folder, 'inner.txt'), 'one\n');
});

test('each fork gets a worktree of its own, and a fork of a fork goes beside it, with its files', { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const first = await fork(t, repo);
  const second = await fork(t, repo);
  assert.equal(real(second.folder), real(path.join(repo, '.claude', 'worktrees', 'fork-2')));
  write(first.folder, 'from-the-fork.txt', 'fork\n');
  const third = await fork(t, first.folder);
  assert.equal(real(third.folder), real(path.join(repo, '.claude', 'worktrees', 'fork-3')));
  assert.equal(read(third.folder, 'from-the-fork.txt'), 'fork\n');
  assert.equal(read(third.folder, 'changed.txt'), 'two\n');
  // A fork's worktree isn't among the files of the next fork made from the session.
  assert.equal(fs.existsSync(path.join(second.folder, '.claude', 'worktrees')), false);
});

test('a repository with no commit yet forks with its files', { skip: !HAS_GIT }, async (t) => {
  const repo = fs.mkdtempSync(path.join(scratch, 'empty-'));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true, maxRetries: 5 }));
  git(repo, 'init', '--quiet');
  write(repo, 'first.txt', 'first\n');
  const made = await fork(t, repo);
  assert.equal(read(made.folder, 'first.txt'), 'first\n');
});

test("a folder that isn't in a git repository can't be forked", { skip: !HAS_GIT }, async (t) => {
  const plain = fs.mkdtempSync(path.join(scratch, 'plain-'));
  t.after(() => fs.rmSync(plain, { recursive: true, force: true }));
  assert.deepEqual(await Worktrees.make(plain), { error: 'Forking needs a git repository.' });
  const gone = path.join(plain, 'gone');
  assert.match((await Worktrees.make(gone)).error ?? '', /isn't there any more/);
});

test("removing a fork's worktree takes its folder and its branch, and leaves the session's alone", { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const made = await Worktrees.make(path.join(repo, 'sub'));
  if (made.error !== undefined) assert.fail(made.error);
  await Worktrees.remove(made.folder);
  const worktree = path.join(repo, '.claude', 'worktrees', 'fork-1');
  assert.equal(fs.existsSync(worktree), false);
  assert.doesNotMatch(git(repo, 'worktree', 'list'), /fork-1/);
  assert.equal(git(repo, 'branch', '--list', 'worktree-fork-1'), '');
  await Worktrees.remove(repo);
  await Worktrees.remove(path.join(repo, 'sub'));
  assert.equal(read(repo, 'changed.txt'), 'two\n');
});

test("a fork's branch with commits of its own stays when its worktree goes", { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const made = await Worktrees.make(repo);
  if (made.error !== undefined) assert.fail(made.error);
  git(made.folder, 'add', '--all');
  git(made.folder, 'commit', '--quiet', '-m', 'the fork');
  await Worktrees.remove(made.folder);
  assert.equal(fs.existsSync(made.folder), false);
  assert.notEqual(git(repo, 'branch', '--list', 'worktree-fork-1'), '');
});

test("a folder named as a fork's worktree that isn't one is left alone", { skip: !HAS_GIT }, async (t) => {
  const repo = repository(t);
  const lookalike = path.join(repo, '.claude', 'worktrees', 'fork-7');
  git(repo, 'init', '--quiet', lookalike);
  write(lookalike, 'mine.txt', 'mine\n');
  await Worktrees.remove(lookalike);
  assert.equal(read(lookalike, 'mine.txt'), 'mine\n');
});
