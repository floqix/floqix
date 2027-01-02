// Tests for the links that have a claude load copies of skills (linkedSkills.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { LinkedSkills } from './linkedSkills.ts';

// The copies of the skills called names, each in a folder of its own with its name in its SKILL.md.
function copiesOf(...names: string[]) {
  const root = TempFolder.make();
  return names.map((name) => {
    const copy = path.join(root, name);
    fs.mkdirSync(copy);
    fs.writeFileSync(path.join(copy, 'SKILL.md'), name);
    return copy;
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
  const [deploy, review, pdf] = copiesOf('deploy', 'review', 'pdf');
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
  const folder = links.folderWith(copiesOf('deploy'));

  // Then
  assert.equal(path.basename(folder), '.floqix');
});

test('the same skills have the same folder, in whatever order they come', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  const copies = copiesOf('deploy', 'review');

  // When
  const folders = [links.folderWith(copies), links.folderWith(copies.toReversed())];

  // Then
  assert.equal(folders[0], folders[1]);
});

test('another version of a skill has a folder of its own, and the one before stays', () => {
  // Given
  const links = new LinkedSkills(TempFolder.make());
  const [before] = copiesOf('deploy');
  const [after] = copiesOf('deploy');
  fs.writeFileSync(path.join(after, 'SKILL.md'), 'deploy, again');

  // When
  const folders = [links.folderWith([before]), links.folderWith([after])];

  // Then
  assert.deepEqual(folders.map(skillsIn), [{ deploy: 'deploy' }, { deploy: 'deploy, again' }]);
});
