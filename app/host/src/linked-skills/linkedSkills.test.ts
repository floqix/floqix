// Tests for the links that have a claude load skills from where they are (linkedSkills.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { LinkedSkills } from './linkedSkills.ts';

// The folders of skills called names, each with its name in its SKILL.md.
function skillFolders(...names: string[]) {
  const root = TempFolder.make();
  return names.map((name) => {
    const folder = path.join(root, name);
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'SKILL.md'), name);
    return folder;
  });
}

// What claude finds in folder, which it's given with --add-dir: the SKILL.md of each skill, by its name.
function skillsIn(folder: string) {
  const skills = path.join(folder, '.claude', 'skills');
  return Object.fromEntries(fs.readdirSync(skills).map((name) => [name, fs.readFileSync(path.join(skills, name, 'SKILL.md'), 'utf8')]));
}

test('claude finds each skill through its link, and no other', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  const [deploy, review, pdf] = skillFolders('deploy', 'review', 'pdf');
  links.folderWith([pdf]);

  // When
  const folder = links.folderWith([deploy, review]);

  // Then
  assert.deepEqual(skillsIn(folder), { deploy: 'deploy', review: 'review' });
});

test('claude is given a folder whose name says that the skills are from Floqix', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());

  // When
  const folder = links.folderWith(skillFolders('deploy'));

  // Then
  assert.equal(path.basename(folder), '.floqix');
});

test('the same skills have the same folder, in whatever order they come', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  const skills = skillFolders('deploy', 'review');

  // When
  const folders = [links.folderWith(skills), links.folderWith(skills.toReversed())];

  // Then
  assert.equal(folders[0], folders[1]);
});

test('a skill of the same name in another folder has links of its own, and the one before stays', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  const [before] = skillFolders('deploy');
  const [after] = skillFolders('deploy');
  fs.writeFileSync(path.join(after, 'SKILL.md'), 'deploy, again');

  // When
  const folders = [links.folderWith([before]), links.folderWith([after])];

  // Then
  assert.deepEqual(folders.map(skillsIn), [{ deploy: 'deploy' }, { deploy: 'deploy, again' }]);
});

test('claude finds a skill as it is now, though it has changed since it was linked', () => {
  // Given
  const [deploy] = skillFolders('deploy');
  const folder = new LinkedSkills(TempFolder.make()).folderWith([deploy]);

  // When
  fs.writeFileSync(path.join(deploy, 'SKILL.md'), 'deploy, again');

  // Then
  assert.deepEqual(skillsIn(folder), { deploy: 'deploy, again' });
});

test('a skill can be linked to where its SKILL.md is there through the link', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  const skills = [...skillFolders('deploy'), path.join(TempFolder.make(), 'gone')];

  // When
  const canLink = skills.map((folder) => links.canLink(folder));

  // Then
  assert.deepEqual(canLink, [true, false]);
});

test('no skill can be linked to where no link can be made', (t) => {
  // Given
  t.mock.method(fs, 'symlinkSync', () => {
    throw new Error('EPERM: operation not permitted, symlink');
  });
  const [deploy] = skillFolders('deploy');

  // When
  const canLink = new LinkedSkills(TempFolder.make()).canLink(deploy);

  // Then
  assert.equal(canLink, false);
});
