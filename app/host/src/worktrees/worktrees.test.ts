// Tests for the git worktrees that forked sessions work in (worktrees.ts), on real
// repositories in a temporary folder, with git's global and system settings left out. npm
// test runs them. They're skipped where git isn't installed.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { FileTexts } from '../protocol/interfaces/FileTexts.ts';
import type { MadeWorktree } from '../protocol/interfaces/MadeWorktree.ts';
import { Worktrees } from './worktrees.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;

// A folder for a test's repositories, removed once the test is over, with git's global
// and system settings left out until then, such as hooks that run on every checkout, or a
// name and email that the commit of a fork's files would otherwise borrow.
function scratch(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-worktrees-'));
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

// Runs git in cwd as a test's own user would, and gives what it printed, without the
// line break at its end. A status line's leading space stays, as it means something. When
// git fails, it throws, with what git said.
function git(cwd: string, ...args: string[]) {
  const identity = { GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@test', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@test' };
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...identity }, stdio: 'pipe' }).trimEnd();
}

function write(folder: string, name: string, text: string) {
  fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
  fs.writeFileSync(path.join(folder, name), text);
}

function read(folder: string, name: string) {
  return fs.readFileSync(path.join(folder, name), 'utf8');
}

// The files in folder, but git's own, each by its path in folder, with / between folders,
// and what it holds.
function files(folder: string) {
  const found: FileTexts = {};
  for (const name of fs.readdirSync(folder, { recursive: true, encoding: 'utf8' })) {
    if (name.split(path.sep)[0] === '.git' || !fs.statSync(path.join(folder, name)).isFile()) continue;
    found[name.split(path.sep).join('/')] = read(folder, name);
  }
  return found;
}

// A folder's real path, as the disk has it, to compare two ways of writing one.
function realPath(folder: string) {
  return fs.realpathSync.native(folder);
}

// What Worktrees.make gave, with the fork's folder as its real path (see realPath).
function withRealPath(made: MadeWorktree) {
  return made.folder === undefined ? made : { ...made, folder: realPath(made.folder) };
}

// A repository with a commit, and a session's work on top of it since: a file changed, a
// change staged, a new file, a deleted one, and one that git ignores.
function repository(t: TestContext) {
  const repo = fs.mkdtempSync(path.join(scratch(t), 'repo-'));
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

// A fork of the session that works in source, for a test that starts from one or looks
// into one. When the fork gets no worktree, it throws; the tests of what Worktrees.make
// gives call that themselves. The fork's worktree is in the repository's folder, so it goes
// with it once the test is over.
async function fork(source: string) {
  const { folder, from } = await Worktrees.make(source);
  if (folder === undefined) throw new Error(`The fork of ${source} got no worktree.`);
  return { folder, from };
}

// Has the test t go on as on a machine without git, which it no longer finds on the PATH
// until the test is over.
function withoutGit(t: TestContext) {
  const { PATH } = process.env;
  process.env.PATH = scratch(t);
  t.after(() => {
    process.env.PATH = PATH;
  });
}

// A repository, and a fork of it whose branch has a commit of its own.
async function forkWithACommit(t: TestContext) {
  const repo = repository(t);
  const made = await fork(repo);
  git(made.folder, 'add', '--all');
  git(made.folder, 'commit', '--quiet', '-m', 'the fork');
  return { repo, made };
}

test("a fork works in fork-1 in the repository's .claude/worktrees, beside Claude Code's own worktrees", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  const made = await Worktrees.make(repo);

  // Then
  const expected = { folder: realPath(path.join(repo, '.claude', 'worktrees', 'fork-1')), from: repo };
  assert.deepEqual(withRealPath(made), expected);
});

test("a fork's worktree has the session's files as they are now", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  const made = await fork(repo);

  // Then
  // Neither the deleted file nor the one git ignores.
  const expected = { '.gitignore': 'ignored.txt\n', 'changed.txt': 'two\n', 'new.txt': 'new\n', 'staged.txt': 'two\n', 'sub/inner.txt': 'one\n' };
  assert.deepEqual(files(made.folder), expected);
});

test("a fork's worktree is on a branch of its own, at the session's commit", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  const made = await fork(repo);

  // Then
  const head = { branch: git(made.folder, 'rev-parse', '--abbrev-ref', 'HEAD'), commit: git(made.folder, 'rev-parse', 'HEAD') };
  const expected = { branch: 'worktree-fork-1', commit: git(repo, 'rev-parse', 'HEAD') };
  assert.deepEqual(head, expected);
});

test("a fork's worktree has the session's changes, not committed", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  const made = await fork(repo);

  // Then
  const changes = git(made.folder, 'status', '--porcelain').split('\n').sort();
  assert.deepEqual(changes, [' D deleted.txt', ' M changed.txt', ' M staged.txt', '?? new.txt']);
});

test("making a fork leaves the session's files, index and stash as they were, without the fork among its files", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const status = git(repo, 'status', '--porcelain');
  const index = git(repo, 'ls-files', '--stage');

  // When
  await fork(repo);

  // Then
  const session = { status: git(repo, 'status', '--porcelain'), index: git(repo, 'ls-files', '--stage'), stash: git(repo, 'stash', 'list') };
  const expected = { status, index, stash: '' };
  assert.deepEqual(session, expected);
});

test("changes in a fork's worktree don't reach the session's folder", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const made = await fork(repo);

  // When
  write(made.folder, 'changed.txt', 'the fork\n');

  // Then
  assert.equal(read(repo, 'changed.txt'), 'two\n');
});

test("changes in the session's folder don't reach a fork's worktree", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const made = await fork(repo);

  // When
  write(repo, 'new.txt', 'the session\n');

  // Then
  assert.equal(read(made.folder, 'new.txt'), 'new\n');
});

test('a session in a folder inside the repository forks into the same folder in the worktree', { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  const made = await Worktrees.make(path.join(repo, 'sub'));

  // Then
  const expected = { folder: realPath(path.join(repo, '.claude', 'worktrees', 'fork-1', 'sub')), from: path.join(repo, 'sub') };
  assert.deepEqual(withRealPath(made), expected);
});

test("a fork of a session in a folder inside the repository has that folder's files", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  const made = await fork(path.join(repo, 'sub'));

  // Then
  assert.deepEqual(files(made.folder), { 'inner.txt': 'one\n' });
});

test('each fork gets a worktree of its own', { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  await fork(repo);

  // When
  const second = await Worktrees.make(repo);

  // Then
  const expected = { folder: realPath(path.join(repo, '.claude', 'worktrees', 'fork-2')), from: repo };
  assert.deepEqual(withRealPath(second), expected);
});

test("a fork's worktree isn't among the files of the next fork made from the session", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  await fork(repo);

  // When
  const second = await fork(repo);

  // Then
  assert.equal(fs.existsSync(path.join(second.folder, '.claude', 'worktrees')), false);
});

test('a fork of a fork goes beside it', { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const first = await fork(repo);
  await fork(repo);

  // When
  const third = await Worktrees.make(first.folder);

  // Then
  const expected = { folder: realPath(path.join(repo, '.claude', 'worktrees', 'fork-3')), from: first.folder };
  assert.deepEqual(withRealPath(third), expected);
});

test("a fork of a fork has the first fork's files", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const first = await fork(repo);
  write(first.folder, 'from-the-fork.txt', 'fork\n');

  // When
  const made = await fork(first.folder);

  // Then
  const expected = {
    '.gitignore': 'ignored.txt\n',
    'changed.txt': 'two\n',
    'from-the-fork.txt': 'fork\n',
    'new.txt': 'new\n',
    'staged.txt': 'two\n',
    'sub/inner.txt': 'one\n',
  };
  assert.deepEqual(files(made.folder), expected);
});

test('a repository with no commit yet forks with its files', { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = fs.mkdtempSync(path.join(scratch(t), 'empty-'));
  git(repo, 'init', '--quiet');
  write(repo, 'first.txt', 'first\n');

  // When
  const made = await fork(repo);

  // Then
  assert.deepEqual(files(made.folder), { 'first.txt': 'first\n' });
});

test("a session in an empty folder forks into the same folder in the worktree, though git keeps no empty folder", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const empty = path.join(repo, 'empty');
  fs.mkdirSync(empty);

  // When
  const made = await fork(empty);

  // Then
  assert.deepEqual(fs.readdirSync(made.folder), []);
});

test("a fork of a session whose folder isn't in a git repository gets no worktree", { skip: !HAS_GIT }, async (t) => {
  // Given
  const plain = fs.mkdtempSync(path.join(scratch(t), 'plain-'));

  // When
  const made = await Worktrees.make(plain);

  // Then
  assert.deepEqual(made, {});
});

test('a fork of a session in a folder that git ignores gets no worktree, which would have none of its files', { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  write(repo, '.gitignore', 'node_modules/\n');
  write(repo, 'node_modules/lib/index.js', 'one\n');

  // When
  const made = await Worktrees.make(path.join(repo, 'node_modules', 'lib'));

  // Then
  assert.deepEqual(made, {});
});

test('a fork of a session in a bare repository, which has no files checked out, gets no worktree', { skip: !HAS_GIT }, async (t) => {
  // Given
  const bare = fs.mkdtempSync(path.join(scratch(t), 'bare-'));
  git(bare, 'init', '--quiet', '--bare');

  // When
  const made = await Worktrees.make(bare);

  // Then
  assert.deepEqual(made, {});
});

test("a repository that git can't use says why, rather than have the fork work in the session's folder", { skip: !HAS_GIT }, async (t) => {
  // Given
  // As when the repository that a worktree is of has moved.
  const broken = fs.mkdtempSync(path.join(scratch(t), 'broken-'));
  write(broken, '.git', 'gitdir: /no-such-repository/.git/worktrees/broken\n');

  // When
  const making = Worktrees.make(broken);

  // Then
  await assert.rejects(making, /^Error: Couldn't fork this session: fatal: not a git repository/);
});

test("without git, a fork of a session whose folder isn't in a repository gets no worktree", { skip: !HAS_GIT }, async (t) => {
  // Given
  const plain = fs.mkdtempSync(path.join(scratch(t), 'plain-'));
  withoutGit(t);

  // When
  const made = await Worktrees.make(plain);

  // Then
  assert.deepEqual(made, {});
});

test('without git, a session in a repository says that forking it needs Git', { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  withoutGit(t);

  // When
  const making = Worktrees.make(path.join(repo, 'sub'));

  // Then
  await assert.rejects(making, /^Error: Forking a session in a Git repository needs Git/);
});

test("a folder that's gone can't be forked", { skip: !HAS_GIT }, async (t) => {
  // Given
  const gone = path.join(scratch(t), 'gone');

  // When
  const making = Worktrees.make(gone);

  // Then
  await assert.rejects(making, /isn't there any more/);
});

test("removing a fork's worktree takes its folder", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const made = await fork(path.join(repo, 'sub'));

  // When
  await Worktrees.remove(made.folder);

  // Then
  assert.equal(fs.existsSync(path.join(repo, '.claude', 'worktrees', 'fork-1')), false);
});

test("removing a fork's worktree takes it off git's list of worktrees", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const made = await fork(path.join(repo, 'sub'));

  // When
  await Worktrees.remove(made.folder);

  // Then
  assert.doesNotMatch(git(repo, 'worktree', 'list'), /fork-1/);
});

test("removing a fork's worktree takes its branch", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const made = await fork(path.join(repo, 'sub'));

  // When
  await Worktrees.remove(made.folder);

  // Then
  assert.equal(git(repo, 'branch', '--list', 'worktree-fork-1'), '');
});

test("removing a fork's worktree leaves the session's files alone", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const made = await fork(path.join(repo, 'sub'));

  // When
  await Worktrees.remove(made.folder);

  // Then
  const expected = {
    '.gitignore': 'ignored.txt\n',
    'changed.txt': 'two\n',
    'ignored.txt': 'secret\n',
    'new.txt': 'new\n',
    'staged.txt': 'two\n',
    'sub/inner.txt': 'one\n',
  };
  assert.deepEqual(files(repo), expected);
});

test("removing the session's own folder, or one inside it, leaves the session alone", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);

  // When
  await Worktrees.remove(repo);
  await Worktrees.remove(path.join(repo, 'sub'));

  // Then
  const expected = {
    '.gitignore': 'ignored.txt\n',
    'changed.txt': 'two\n',
    'ignored.txt': 'secret\n',
    'new.txt': 'new\n',
    'staged.txt': 'two\n',
    'sub/inner.txt': 'one\n',
  };
  assert.deepEqual(files(repo), expected);
});

test("removing a fork's worktree takes it even when its branch has commits of its own", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { made } = await forkWithACommit(t);

  // When
  await Worktrees.remove(made.folder);

  // Then
  assert.equal(fs.existsSync(made.folder), false);
});

test("a fork's branch with commits of its own stays when its worktree goes", { skip: !HAS_GIT }, async (t) => {
  // Given
  const { repo, made } = await forkWithACommit(t);

  // When
  await Worktrees.remove(made.folder);

  // Then
  assert.notEqual(git(repo, 'branch', '--list', 'worktree-fork-1'), '');
});

test("a folder named as a fork's worktree that isn't one is left alone", { skip: !HAS_GIT }, async (t) => {
  // Given
  const repo = repository(t);
  const lookalike = path.join(repo, '.claude', 'worktrees', 'fork-7');
  git(repo, 'init', '--quiet', lookalike);
  write(lookalike, 'mine.txt', 'mine\n');

  // When
  await Worktrees.remove(lookalike);

  // Then
  assert.equal(read(lookalike, 'mine.txt'), 'mine\n');
});
