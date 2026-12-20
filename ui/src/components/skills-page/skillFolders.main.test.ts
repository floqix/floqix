// Tests for reading skills and searching folders for them (skillFolders.main.ts): what a
// SKILL.md says (SkillFolders.readSkillFile), where a skill is (SkillFolders.whereIs),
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
  const file = SkillFolders.readSkillFile('---\nname: deploy-preview\ndescription: Builds the site.\n---\n\n# Deploy\n\nRun it.\n');
  assert.deepEqual(file, { name: 'deploy-preview', description: 'Builds the site.', instructions: '# Deploy\n\nRun it.' });
});

test('reads a SKILL.md with Windows line endings and a byte order mark', () => {
  const file = SkillFolders.readSkillFile('﻿---\r\nname: pdf\r\ndescription: Reads PDFs.\r\n---\r\nBody\r\n');
  assert.deepEqual(file, { name: 'pdf', description: 'Reads PDFs.', instructions: 'Body' });
});

test('takes a description with a colon in it whole', () => {
  assert.equal(SkillFolders.readSkillFile('---\ndescription: Use when: the user asks\n---\n').description, 'Use when: the user asks');
});

test('joins a plain description that goes on over indented lines', () => {
  const file = SkillFolders.readSkillFile('---\ndescription: Reads PDFs,\n  fills forms\n  and merges them.\nname: pdf\n---\n');
  assert.equal(file.description, 'Reads PDFs, fills forms and merges them.');
  assert.equal(file.name, 'pdf');
});

test('undoes the quotes and escapes of quoted values', () => {
  assert.equal(SkillFolders.readSkillFile('---\ndescription: "Say \\"hi\\" \\\\ bye"\n---\n').description, 'Say "hi" \\ bye');
  assert.equal(SkillFolders.readSkillFile("---\ndescription: 'It''s here: now'\n---\n").description, "It's here: now");
});

test('keeps the lines of a | block and joins those of a > block', () => {
  const literal = SkillFolders.readSkillFile('---\ndescription: |\n  First line.\n  Second line.\nname: a\n---\n');
  assert.equal(literal.description, 'First line.\nSecond line.');
  const folded = SkillFolders.readSkillFile('---\ndescription: >-\n  One\n  sentence.\n\n  Another.\n---\n');
  assert.equal(folded.description, 'One sentence.\nAnother.');
});

test('takes a file with no frontmatter as all instructions', () => {
  assert.deepEqual(SkillFolders.readSkillFile('# Just text\n'), { instructions: '# Just text' });
  assert.deepEqual(SkillFolders.readSkillFile('---\nname: never closed\n'), { instructions: '---\nname: never closed' });
});

test('says where a skill is: personal, in a project, or elsewhere', () => {
  const home = path.resolve('home-of-test');
  const personal = path.join(home, '.claude', 'skills');
  assert.deepEqual(SkillFolders.whereIs(path.join(personal, 'notes'), personal), { scope: 'personal', place: 'Personal' });
  assert.deepEqual(SkillFolders.whereIs(path.join(personal, 'synced', 'abc', 'pdf'), personal), { scope: 'personal', place: 'Personal' });
  assert.deepEqual(SkillFolders.whereIs(path.join(home, 'code', 'website', '.claude', 'skills', 'deploy'), personal), {
    scope: 'project',
    place: 'website',
  });
  assert.deepEqual(SkillFolders.whereIs(path.join(home, 'Downloads', 'skills-main', 'skills', 'pdf'), personal), {
    scope: 'other',
    place: 'skills-main',
  });
  assert.deepEqual(SkillFolders.whereIs(path.join(home, 'code', 'impeccable', '.cursor', 'skills', 'impeccable'), personal), {
    scope: 'other',
    place: 'impeccable',
  });
});

test('finds your personal skills in CLAUDE_CONFIG_DIR when it is set', () => {
  const home = path.resolve('home-of-test');
  assert.equal(SkillFolders.personalSkillsFolder({}, home), path.join(home, '.claude', 'skills'));
  assert.equal(SkillFolders.personalSkillsFolder({ CLAUDE_CONFIG_DIR: path.resolve('elsewhere') }, home), path.join(path.resolve('elsewhere'), 'skills'));
});

test('reads a skill folder, and marks one that is gone as missing', async (t) => {
  const root = await scratch(t);
  await write(root, ['pdf', 'SKILL.md'], '---\ndescription: Reads PDFs.\n---\nUse the scripts.');
  await write(root, ['pdf', 'scripts', 'read.py'], '');
  await write(root, ['pdf', 'forms.md'], '');
  await write(root, ['pdf', '.DS_Store'], '');
  const skill = await SkillFolders.readSkill(path.join(root, 'pdf'), path.join(root, 'personal'));
  assert.equal(skill.name, 'pdf');
  assert.equal(skill.description, 'Reads PDFs.');
  assert.equal(skill.instructions, 'Use the scripts.');
  assert.deepEqual(skill.files, ['forms.md', 'scripts/']);
  assert.equal(skill.missing, undefined);

  const gone = await SkillFolders.readSkill(path.join(root, 'gone'), path.join(root, 'personal'));
  assert.equal(gone.name, 'gone');
  assert.equal(gone.missing, true);
});

test('finds the skill folders under a folder, and leaves out copies and packages', async (t) => {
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

  const search = await SkillFolders.searchForSkills(root, path.join(root, 'personal'));
  assert.equal(search.name, path.basename(root));
  assert.equal(search.stopped, false);
  assert.deepEqual(
    search.skills.map((each) => [each.name, each.within, each.scope, each.place]),
    [
      ['deploy-preview', path.join('website', '.claude', 'skills', 'deploy-preview'), 'project', 'website'],
      ['pdf', path.join('collection', 'skills', 'pdf'), 'other', 'collection'],
    ],
  );
});

test("leaves out and counts the skills made for other tools and in tests, and lists Claude Code's copy first", async (t) => {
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

  const search = await SkillFolders.searchForSkills(root, path.join(root, 'personal'));
  assert.deepEqual(
    search.skills.map((each) => [each.name, each.within, each.forClaude]),
    [
      ['notes', path.join('.claude', 'skills', 'notes'), true],
      ['polish', path.join('zeta', '.claude', 'skills', 'polish'), true],
      ['polish', path.join('alpha-plugin', 'skills', 'polish'), false],
    ],
  );
  assert.equal(search.otherTools, 4);
  assert.equal(search.tests, 2);
});

test("finds another tool's skills when its folder is the one searched", async (t) => {
  const root = await scratch(t);
  await write(root, ['.cursor', 'skills', 'polish', 'SKILL.md'], '---\nname: polish\n---\n');
  const search = await SkillFolders.searchForSkills(path.join(root, '.cursor'), path.join(root, 'personal'));
  assert.deepEqual(
    search.skills.map((each) => each.within),
    [path.join('skills', 'polish')],
  );
  assert.equal(search.otherTools, 0);
});

test('finds the folder searched when it is a skill itself', async (t) => {
  const root = await scratch(t);
  await write(root, ['notes', 'SKILL.md'], '---\nname: notes\n---\n');
  const search = await SkillFolders.searchForSkills(path.join(root, 'notes'), path.join(root, 'personal'));
  assert.deepEqual(
    search.skills.map((each) => each.within),
    ['notes'],
  );
});

test('stops after the most folders it looks in, and says so', async (t) => {
  const root = await scratch(t);
  for (const name of ['a', 'b', 'c', 'd']) await write(root, [name, 'deeper', 'x', 'SKILL.md'], '---\nname: x\n---\n');
  const search = await SkillFolders.searchForSkills(root, path.join(root, 'personal'), 3);
  assert.equal(search.stopped, true);
  assert.deepEqual(search.skills, []);
});

test('takes a link to a skill folder as that skill, without following links further', async (t) => {
  const root = await scratch(t);
  await write(root, ['elsewhere', 'linked', 'SKILL.md'], '---\nname: linked\n---\n');
  await fs.promises.mkdir(path.join(root, 'skills'));
  // A junction on Windows, which needs no administrator, and a symbolic link elsewhere.
  await fs.promises.symlink(path.join(root, 'elsewhere', 'linked'), path.join(root, 'skills', 'linked'), 'junction');
  await fs.promises.symlink(root, path.join(root, 'skills', 'loop'), 'junction');
  const search = await SkillFolders.searchForSkills(path.join(root, 'skills'), path.join(root, 'personal'));
  assert.deepEqual(
    search.skills.map((each) => each.path),
    [path.join(root, 'skills', 'linked')],
  );
});

test("says which skills Claude loads in a session anyway: personal ones, and the session folder's own", async (t) => {
  const root = await scratch(t);
  const personal = path.join(root, 'home', '.claude', 'skills');
  const project = path.join(root, 'app');
  await write(root, ['app', '.claude', 'skills', 'deploy', 'SKILL.md'], '---\nname: deploy\n---\n');
  // A fork's worktree, whose .claude/skills is a copy of the project's.
  const worktree = path.join(root, 'app', '.claude', 'worktrees', 'fork-1');
  await write(worktree, ['.claude', 'skills', 'deploy', 'SKILL.md'], '---\nname: deploy\n---\n');
  assert.equal(SkillFolders.alwaysOnIn(path.join(personal, 'notes'), project, personal), 'personal');
  assert.equal(SkillFolders.alwaysOnIn(path.join(project, '.claude', 'skills', 'deploy'), project, personal), 'project');
  assert.equal(SkillFolders.alwaysOnIn(path.join(project, '.claude', 'skills', 'deploy'), worktree, personal), 'project');
  assert.equal(SkillFolders.alwaysOnIn(path.join(root, 'downloads', 'skills', 'pdf'), project, personal), undefined);
  assert.equal(SkillFolders.alwaysOnIn(path.join(root, 'other', '.claude', 'skills', 'lint'), project, personal), undefined);
});
