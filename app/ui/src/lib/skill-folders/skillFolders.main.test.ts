// Tests for where skills' folders are, and reading one (skillFolders.main.ts): where a
// skill is (SkillFolders.whereIs), your personal skills' folder
// (SkillFolders.personalSkillsFolder), reading a skill's folder (SkillFolders.readSkill),
// and which skills Claude loads in a session anyway (SkillFolders.alwaysOnIn). npm test
// runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeConfigFolder } from '../claudeConfigFolder.main.ts';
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

test("your personal skills are in skills, in Claude Code's own folder", () => {
  // Given
  const own = ClaudeConfigFolder.path();

  // When
  const folder = SkillFolders.personalSkillsFolder();

  // Then
  assert.equal(folder, path.join(own, 'skills'));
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

test("Claude Code finds a personal skill and the project's own by itself, but not one elsewhere by the name of one of those", () => {
  // Given
  const personal = path.resolve('/home/sam/.claude/skills');
  const project = path.resolve('/code/shop');
  const folders = [path.join(personal, 'notes'), path.join(project, '.claude', 'skills', 'deploy'), path.resolve('/downloads/deploy')];

  // When
  const found = folders.map((folder) => SkillFolders.isFoundByClaude(folder, project, personal));

  // Then
  assert.deepEqual(found, [true, true, false]);
});
