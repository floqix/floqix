// Tests for reading skills and searching folders for them (skillFolders.main.ts): what a
// SKILL.md says (SkillFolders.parseSkillFile), where a skill is (SkillFolders.whereIs),
// your personal skills' folder (SkillFolders.personalSkillsFolder), reading a skill's
// folder (SkillFolders.readSkill), what a search finds and leaves out
// (SkillFolders.searchForSkills), and which skills Claude loads in a session anyway
// (SkillFolders.alwaysOnIn). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { SkillFolders } from './skillFolders.main.ts';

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

test('reads the name, description and instructions of a SKILL.md', () => {
  // Given
  const text = '---\nname: deploy-preview\ndescription: Builds the site.\n---\n\n# Deploy\n\nRun it.\n';

  // When
  const file = SkillFolders.parseSkillFile(text);

  // Then
  const expected = { name: 'deploy-preview', description: 'Builds the site.', instructions: '# Deploy\n\nRun it.' };
  assert.deepEqual(file, expected);
});

test('reads a SKILL.md with Windows line endings and a byte order mark', () => {
  // Given
  const text = '﻿---\r\nname: pdf\r\ndescription: Reads PDFs.\r\n---\r\nBody\r\n';

  // When
  const file = SkillFolders.parseSkillFile(text);

  // Then
  const expected = { name: 'pdf', description: 'Reads PDFs.', instructions: 'Body' };
  assert.deepEqual(file, expected);
});

test('takes a description with a colon in it whole', () => {
  // Given
  const text = '---\ndescription: Use when: the user asks\n---\n';

  // When
  const file = SkillFolders.parseSkillFile(text);

  // Then
  assert.equal(file.description, 'Use when: the user asks');
});

test('joins a plain description that goes on over indented lines', () => {
  // Given
  const text = '---\ndescription: Reads PDFs,\n  fills forms\n  and merges them.\nname: pdf\n---\n';

  // When
  const file = SkillFolders.parseSkillFile(text);

  // Then
  const expected = { name: 'pdf', description: 'Reads PDFs, fills forms and merges them.', instructions: '' };
  assert.deepEqual(file, expected);
});

test('undoes the quotes and escapes of quoted values', () => {
  // Given
  const texts = ['---\ndescription: "Say \\"hi\\" \\\\ bye"\n---\n', "---\ndescription: 'It''s here: now'\n---\n"];

  // When
  const descriptions = texts.map((text) => SkillFolders.parseSkillFile(text).description);

  // Then
  assert.deepEqual(descriptions, ['Say "hi" \\ bye', "It's here: now"]);
});

test('keeps the lines of a | block', () => {
  // Given
  const text = '---\ndescription: |\n  First line.\n  Second line.\nname: a\n---\n';

  // When
  const file = SkillFolders.parseSkillFile(text);

  // Then
  assert.equal(file.description, 'First line.\nSecond line.');
});

test('joins the lines of a > block', () => {
  // Given
  const text = '---\ndescription: >-\n  One\n  sentence.\n\n  Another.\n---\n';

  // When
  const file = SkillFolders.parseSkillFile(text);

  // Then
  assert.equal(file.description, 'One sentence.\nAnother.');
});

test('takes a file with no frontmatter as all instructions', () => {
  // Given
  const texts = ['# Just text\n', '---\nname: never closed\n'];

  // When
  const files = texts.map((text) => SkillFolders.parseSkillFile(text));

  // Then
  assert.deepEqual(files, [{ instructions: '# Just text' }, { instructions: '---\nname: never closed' }]);
});

test('says where a skill is: personal, in a project, or elsewhere', () => {
  // Given
  const home = path.resolve('home-of-test');
  const personal = path.join(home, '.claude', 'skills');
  const folders = [
    path.join(personal, 'notes'),
    path.join(personal, 'synced', 'abc', 'pdf'),
    path.join(home, 'code', 'website', '.claude', 'skills', 'deploy'),
    path.join(home, 'Downloads', 'skills-main', 'skills', 'pdf'),
    path.join(home, 'code', 'impeccable', '.cursor', 'skills', 'impeccable'),
  ];

  // When
  const places = folders.map((folder) => SkillFolders.whereIs(folder, personal));

  // Then
  const expected = [
    { scope: 'personal', place: 'Personal' },
    { scope: 'personal', place: 'Personal' },
    { scope: 'project', place: 'website' },
    { scope: 'other', place: 'skills-main' },
    { scope: 'other', place: 'impeccable' },
  ];
  assert.deepEqual(places, expected);
});

test("finds your personal skills in ~/.claude/skills when CLAUDE_CONFIG_DIR isn't set", () => {
  // Given
  const home = path.resolve('home-of-test');

  // When
  const folder = SkillFolders.personalSkillsFolder({}, home);

  // Then
  assert.equal(folder, path.join(home, '.claude', 'skills'));
});

test('finds your personal skills in CLAUDE_CONFIG_DIR when it is set', () => {
  // Given
  const env = { CLAUDE_CONFIG_DIR: path.resolve('elsewhere') };

  // When
  const folder = SkillFolders.personalSkillsFolder(env, path.resolve('home-of-test'));

  // Then
  assert.equal(folder, path.join(path.resolve('elsewhere'), 'skills'));
});

test('reads a skill folder', async (t) => {
  // Given
  const root = await scratch(t);
  await write(root, ['pdf', 'SKILL.md'], '---\ndescription: Reads PDFs.\n---\nUse the scripts.');
  await write(root, ['pdf', 'scripts', 'read.py'], '');
  await write(root, ['pdf', 'forms.md'], '');
  await write(root, ['pdf', '.DS_Store'], '');

  // When
  const skill = await SkillFolders.readSkill(path.join(root, 'pdf'), path.join(root, 'personal'));

  // Then
  const expected = {
    path: path.join(root, 'pdf'),
    name: 'pdf',
    description: 'Reads PDFs.',
    instructions: 'Use the scripts.',
    files: ['forms.md', 'scripts/'],
    scope: 'other',
    place: path.basename(root),
  };
  assert.deepEqual(skill, expected);
});

test('marks a skill folder that is gone as missing', async (t) => {
  // Given
  const root = await scratch(t);

  // When
  const skill = await SkillFolders.readSkill(path.join(root, 'gone'), path.join(root, 'personal'));

  // Then
  const expected = {
    path: path.join(root, 'gone'),
    name: 'gone',
    description: '',
    instructions: '',
    files: [],
    scope: 'other',
    place: path.basename(root),
    missing: true,
  };
  assert.deepEqual(skill, expected);
});

test('finds the skill folders under a folder, and leaves out copies and packages', async (t) => {
  // Given
  const root = await scratch(t);
  const skill = (name: string) => `---\nname: ${name}\ndescription: About ${name}.\n---\n`;
  await write(root, ['website', '.claude', 'skills', 'deploy-preview', 'SKILL.md'], skill('deploy-preview'));
  await write(root, ['website', '.claude', 'skills', 'deploy-preview', 'scripts', 'inner', 'SKILL.md'], skill('inner'));
  await write(root, ['website', '.claude', 'worktrees', 'copy', '.claude', 'skills', 'deploy-preview', 'SKILL.md'], skill('copy'));
  await write(root, ['website', 'node_modules', 'pkg', 'skills', 'bundled', 'SKILL.md'], skill('bundled'));
  await write(root, ['website', '.git', 'skills', 'git-thing', 'SKILL.md'], skill('git-thing'));
  await write(root, ['synced', '.staging', '1', '.replaced-a', 'SKILL.md'], skill('staged'));
  await write(root, ['synced', '.trash', 'old', 'SKILL.md'], skill('trashed'));
  await write(root, ['collection', 'skills', 'pdf', 'SKILL.md'], skill('pdf'));
  await write(root, ['collection', 'skills', 'not-a-skill', 'README.md'], 'No SKILL.md here.');

  // When
  const search = await SkillFolders.searchForSkills(root, path.join(root, 'personal'));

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
  const search = await SkillFolders.searchForSkills(root, path.join(root, 'personal'));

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
  const search = await SkillFolders.searchForSkills(path.join(root, '.cursor'), path.join(root, 'personal'));

  // Then
  const expected = { name: '.cursor', skills: [path.join('skills', 'polish')], leftOutForOtherTools: 0, leftOutAsTests: 0, stopped: false };
  assert.deepEqual({ ...search, skills: search.skills.map((each) => each.relativePath) }, expected);
});

test('finds the folder searched when it is a skill itself', async (t) => {
  // Given
  const root = await scratch(t);
  await write(root, ['notes', 'SKILL.md'], '---\nname: notes\n---\n');

  // When
  const search = await SkillFolders.searchForSkills(path.join(root, 'notes'), path.join(root, 'personal'));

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
  const search = await SkillFolders.searchForSkills(root, path.join(root, 'personal'), 3);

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
  const search = await SkillFolders.searchForSkills(path.join(root, 'skills'), path.join(root, 'personal'));

  // Then
  assert.deepEqual(
    search.skills.map((each) => each.path),
    [path.join(root, 'skills', 'linked')],
  );
});

test("says which skills Claude loads in a session anyway: personal ones, and the session folder's own", async (t) => {
  // Given
  const root = await scratch(t);
  const personal = path.join(root, 'home', '.claude', 'skills');
  const project = path.join(root, 'app');
  await write(root, ['app', '.claude', 'skills', 'deploy', 'SKILL.md'], '---\nname: deploy\n---\n');
  // A fork's worktree, whose .claude/skills is a copy of the project's.
  const worktree = path.join(root, 'app', '.claude', 'worktrees', 'fork-1');
  await write(worktree, ['.claude', 'skills', 'deploy', 'SKILL.md'], '---\nname: deploy\n---\n');

  // When
  const loaded = [
    SkillFolders.alwaysOnIn(path.join(personal, 'notes'), project, personal),
    SkillFolders.alwaysOnIn(path.join(project, '.claude', 'skills', 'deploy'), project, personal),
    SkillFolders.alwaysOnIn(path.join(project, '.claude', 'skills', 'deploy'), worktree, personal),
    SkillFolders.alwaysOnIn(path.join(root, 'downloads', 'skills', 'pdf'), project, personal),
    SkillFolders.alwaysOnIn(path.join(root, 'other', '.claude', 'skills', 'lint'), project, personal),
  ];

  // Then
  assert.deepEqual(loaded, ['personal', 'project', 'project', undefined, undefined]);
});
