// Tests for what a search for skills finds and leaves out (skillFinder.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { SkillFinder } from './skillFinder.main.ts';

// A folder to search, removed once the test is over, its path as fs.realpath gives it.
async function scratch(t: TestContext) {
  const made = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'floqix-skills-'));
  t.after(() => fs.promises.rm(made, { recursive: true, force: true }));
  return fs.promises.realpath(made);
}

// Writes text to the file at parts under root, making its folders.
async function write(root: string, parts: string[], text: string) {
  const file = path.join(root, ...parts);
  await fs.promises.mkdir(path.dirname(file), { recursive: true });
  await fs.promises.writeFile(file, text);
}

test('finds the skill folders under a folder, and leaves out copies and packages', async (t) => {
  // Given
  const root = await scratch(t);
  const skill = (name: string) => `---\nname: ${name}\ndescription: About ${name}.\n---\n`;
  await write(root, ['website', '.claude', 'skills', 'deploy-preview', 'SKILL.md'], skill('deploy-preview'));
  await write(root, ['website', '.claude', 'skills', 'deploy-preview', 'scripts', 'inner', 'SKILL.md'], skill('inner'));
  await write(root, ['website', '.claude', 'worktrees', 'copy', '.claude', 'skills', 'deploy-preview', 'SKILL.md'], skill('copy'));
  await write(root, ['website', 'node_modules', 'pkg', 'skills', 'bundled', 'SKILL.md'], skill('bundled'));
  await write(root, ['website', '.git', 'skills', 'git-thing', 'SKILL.md'], skill('git-thing'));
  await write(root, ['website', '.floqix', 'skills', 'pdf', 'SKILL.md'], skill('pdf'));
  await write(root, ['synced', '.staging', '1', '.replaced-a', 'SKILL.md'], skill('staged'));
  await write(root, ['synced', '.trash', 'old', 'SKILL.md'], skill('trashed'));
  await write(root, ['collection', 'skills', 'pdf', 'SKILL.md'], skill('pdf'));
  await write(root, ['collection', 'skills', 'not-a-skill', 'README.md'], 'No SKILL.md here.');

  // When
  const search = await SkillFinder.search(root, path.join(root, 'personal'));

  // Then
  const expected = {
    name: path.basename(root),
    skills: [
      ['deploy-preview', path.join('website', '.claude', 'skills', 'deploy-preview'), 'project', 'website'],
      ['pdf', path.join('collection', 'skills', 'pdf'), 'other', 'collection'],
    ],
    leftOutForOtherTools: 0,
    leftOutAsTests: 0,
    stopped: false,
  };
  assert.deepEqual({ ...search, skills: search.skills.map((each) => [each.name, each.relativePath, each.scope, each.place]) }, expected);
});

test("leaves out and counts the skills made for other tools and in tests, and lists Claude Code's copy first", async (t) => {
  // Given
  const root = await scratch(t);
  const skill = (name: string) => `---\nname: ${name}\n---\n`;
  await write(root, ['.claude', 'skills', 'notes', 'SKILL.md'], skill('notes'));
  // Copies of one skill: one in a plugin, and one made for Claude Code, whose path comes
  // later, and four made for other tools.
  await write(root, ['alpha-plugin', 'skills', 'polish', 'SKILL.md'], skill('polish'));
  await write(root, ['zeta', '.claude', 'skills', 'polish', 'SKILL.md'], skill('polish'));
  for (const tool of ['.agents', '.cursor', '.github']) await write(root, [tool, 'skills', 'polish', 'SKILL.md'], skill('polish'));
  await write(root, ['.cursor', 'skills', 'cursor-only', 'SKILL.md'], skill('cursor-only'));
  // Tests' data, even in a .claude folder.
  await write(root, ['tests', 'workspace', '.claude', 'skills', 'audit', 'SKILL.md'], skill('audit'));
  await write(root, ['src', '__tests__', 'skills', 'lint', 'SKILL.md'], skill('lint'));

  // When
  const search = await SkillFinder.search(root, path.join(root, 'personal'));

  // Then
  const expected = {
    name: path.basename(root),
    skills: [
      ['notes', path.join('.claude', 'skills', 'notes'), true],
      ['polish', path.join('zeta', '.claude', 'skills', 'polish'), true],
      ['polish', path.join('alpha-plugin', 'skills', 'polish'), false],
    ],
    leftOutForOtherTools: 4,
    leftOutAsTests: 2,
    stopped: false,
  };
  assert.deepEqual({ ...search, skills: search.skills.map((each) => [each.name, each.relativePath, each.forClaude]) }, expected);
});

test("finds another tool's skills when its folder is the one searched", async (t) => {
  // Given
  const root = await scratch(t);
  await write(root, ['.cursor', 'skills', 'polish', 'SKILL.md'], '---\nname: polish\n---\n');

  // When
  const search = await SkillFinder.search(path.join(root, '.cursor'), path.join(root, 'personal'));

  // Then
  const expected = { name: '.cursor', skills: [path.join('skills', 'polish')], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: false };
  assert.deepEqual({ ...search, skills: search.skills.map((each) => each.relativePath) }, expected);
});

test('finds the folder searched when it is a skill itself', async (t) => {
  // Given
  const root = await scratch(t);
  await write(root, ['notes', 'SKILL.md'], '---\nname: notes\n---\n');

  // When
  const search = await SkillFinder.search(path.join(root, 'notes'), path.join(root, 'personal'));

  // Then
  assert.deepEqual(
    search.skills.map((each) => each.relativePath),
    ['notes'],
  );
});

test('stops after the most folders it looks in, and says so', async (t) => {
  // Given
  const root = await scratch(t);
  for (const name of ['a', 'b', 'c', 'd']) await write(root, [name, 'deeper', 'x', 'SKILL.md'], '---\nname: x\n---\n');

  // When
  const search = await SkillFinder.search(root, path.join(root, 'personal'), 3);

  // Then
  const expected = { name: path.basename(root), skills: [], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: true };
  assert.deepEqual(search, expected);
});

test('takes a link to a skill folder as that skill, without following links further', async (t) => {
  // Given
  const root = await scratch(t);
  await write(root, ['elsewhere', 'linked', 'SKILL.md'], '---\nname: linked\n---\n');
  await fs.promises.mkdir(path.join(root, 'skills'));
  // A junction on Windows, which needs no administrator, and a symbolic link elsewhere.
  await fs.promises.symlink(path.join(root, 'elsewhere', 'linked'), path.join(root, 'skills', 'linked'), 'junction');
  await fs.promises.symlink(root, path.join(root, 'skills', 'loop'), 'junction');

  // When
  const search = await SkillFinder.search(path.join(root, 'skills'), path.join(root, 'personal'));

  // Then
  assert.deepEqual(
    search.skills.map((each) => each.path),
    [path.join(root, 'skills', 'linked')],
  );
});
