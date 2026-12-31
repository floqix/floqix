// Tests for SkillLinks (skillLinks.ts). What claude is started with for them is tested beside
// FloqixFolder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../testing.ts';
import { SkillLinks } from './skillLinks.ts';

// A .floqix folder with copies of the skills called names, each with a file that says its name,
// and where the links to them go.
function copiesOf(...names: string[]) {
  const root = Testing.tempFolder();
  const copies = names.map((name) => path.join(root, 'skills', name));
  for (const copy of copies) {
    fs.mkdirSync(copy, { recursive: true });
    fs.writeFileSync(path.join(copy, 'SKILL.md'), path.basename(copy));
  }
  return { root, copies, linksFolder: path.join(root, '.claude', 'skills') };
}

// What each skill's file says, by the name that it's found under in folder.
function found(folder: string) {
  return Object.fromEntries(fs.readdirSync(folder).map((name) => [name, fs.readFileSync(path.join(folder, name, 'SKILL.md'), 'utf8')]));
}

test('each copy is found through a link by its name', () => {
  // Given
  const { root, copies, linksFolder } = copiesOf('deploy', 'review');

  // When
  new SkillLinks(root).set(copies);

  // Then
  assert.deepEqual(found(linksFolder), { deploy: 'deploy', review: 'review' });
});

test('a copy that loses its link stays as it was', () => {
  // Given
  const { root, copies } = copiesOf('deploy');
  const links = new SkillLinks(root);
  links.set(copies);

  // When
  links.set([]);

  // Then
  assert.deepEqual(found(path.join(root, 'skills')), { deploy: 'deploy' });
});

test('a link that is right already stays, for a claude that watches it', () => {
  // Given
  const { root, copies, linksFolder } = copiesOf('deploy', 'review');
  const links = new SkillLinks(root);
  links.set(copies);
  const before = fs.lstatSync(path.join(linksFolder, 'deploy'), { bigint: true });

  // When
  links.set(copies.slice(0, 1));

  // Then
  const after = fs.lstatSync(path.join(linksFolder, 'deploy'), { bigint: true });
  assert.deepEqual([after.ino, after.birthtimeNs], [before.ino, before.birthtimeNs]);
});

test('a link takes the place of what else has its name', () => {
  // Given
  const { root, copies, linksFolder } = copiesOf('deploy', 'review');
  const elsewhere = copiesOf('elsewhere').copies[0];
  fs.mkdirSync(path.join(linksFolder, 'deploy'), { recursive: true });
  fs.writeFileSync(path.join(linksFolder, 'deploy', 'SKILL.md'), 'mine');
  fs.symlinkSync(elsewhere, path.join(linksFolder, 'review'), 'junction');

  // When
  new SkillLinks(root).set(copies);

  // Then
  assert.deepEqual(found(linksFolder), { deploy: 'deploy', review: 'review' });
});

test('a link that leads nowhere, as once the project has been moved, is replaced', () => {
  // Given
  const { root, copies, linksFolder } = copiesOf('deploy');
  fs.mkdirSync(linksFolder, { recursive: true });
  fs.symlinkSync(path.join(root, 'moved', 'skills', 'deploy'), path.join(linksFolder, 'deploy'), 'junction');

  // When
  new SkillLinks(root).set(copies);

  // Then
  assert.deepEqual(found(linksFolder), { deploy: 'deploy' });
});

test('with nothing to link, no folder is made for the links', () => {
  // Given
  const { root } = copiesOf('deploy');

  // When
  new SkillLinks(root).set([]);

  // Then
  assert.deepEqual(fs.readdirSync(root), ['skills']);
});
