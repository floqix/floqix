import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../testing.ts';
import { ProjectSkills } from './projectSkills.ts';

// A project folder with a skill folder in its .claude/skills for each of names, each with a
// SKILL.md that says its name, and the skills folder.
function projectWith(names: string[]) {
  const folder = Testing.tempFolder();
  const skills = path.join(folder, '.claude', 'skills');
  for (const name of names) {
    fs.mkdirSync(path.join(skills, name), { recursive: true });
    fs.writeFileSync(path.join(skills, name, 'SKILL.md'), `# ${name}`);
  }
  fs.mkdirSync(skills, { recursive: true });
  return { folder, skills };
}

test('lists a project’s skills A to Z', async () => {
  // Given
  const { folder } = projectWith(['write-tests', 'deploy']);

  // When
  const skills = await ProjectSkills.list(folder);

  // Then
  assert.deepEqual(
    skills.map((skill) => skill.text),
    ['# deploy', '# write-tests'],
  );
});

test('lists a skill’s supporting files, with a slash after each folder', async () => {
  // Given
  const { folder, skills } = projectWith(['deploy']);
  fs.mkdirSync(path.join(skills, 'deploy', 'scripts'));
  fs.writeFileSync(path.join(skills, 'deploy', 'notes.md'), '');
  fs.writeFileSync(path.join(skills, 'deploy', '.hidden'), '');

  // When
  const [skill] = await ProjectSkills.list(folder);

  // Then
  assert.deepEqual(skill.files, ['notes.md', 'scripts/']);
});

test('lists a skill that the project links to, as npx skills installs one', async () => {
  // Given
  const { folder, skills } = projectWith(['deploy']);
  const installed = path.join(folder, '.agents', 'skills', 'write-tests');
  fs.mkdirSync(installed, { recursive: true });
  fs.writeFileSync(path.join(installed, 'SKILL.md'), '# write-tests');
  // A junction on Windows, which needs no administrator, and a symbolic link elsewhere.
  fs.symlinkSync(installed, path.join(skills, 'write-tests'), 'junction');

  // When
  const listed = await ProjectSkills.list(folder);

  // Then
  assert.deepEqual(
    listed.map((skill) => [skill.folder, skill.text]),
    [
      [path.join(skills, 'deploy'), '# deploy'],
      [path.join(skills, 'write-tests'), '# write-tests'],
    ],
  );
});

test('leaves out a file, a folder with no SKILL.md and one whose name starts with a dot', async () => {
  // Given
  const { folder, skills } = projectWith(['deploy', '.draft']);
  fs.mkdirSync(path.join(skills, 'notes'));
  fs.writeFileSync(path.join(skills, 'README.md'), '');

  // When
  const listed = await ProjectSkills.list(folder);

  // Then
  assert.deepEqual(
    listed.map((skill) => path.basename(skill.folder)),
    ['deploy'],
  );
});

test('lists none for a project with no .claude/skills', async () => {
  // Given
  const folder = Testing.tempFolder();

  // When
  const skills = await ProjectSkills.list(folder);

  // Then
  assert.deepEqual(skills, []);
});

test('reads no more of a SKILL.md than its limit', async () => {
  // Given
  const { folder, skills } = projectWith(['big']);
  fs.writeFileSync(path.join(skills, 'big', 'SKILL.md'), 'x'.repeat(ProjectSkills.MAX_TEXT + 10));

  // When
  const [skill] = await ProjectSkills.list(folder);

  // Then
  assert.equal(skill.text.length, ProjectSkills.MAX_TEXT);
});
