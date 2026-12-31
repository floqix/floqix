// Tests for ProjectSkillLinks (projectSkillLinks.ts). What claude is started with for them is tested
// beside FloqixFolder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { ProjectSkillLinks } from './projectSkillLinks.ts';

// Copies of the skills called names, in a folder of their own, each with a file that says its name,
// the links to them, which there are none of yet, and where those go.
function copiesOf(...names: string[]) {
  const root = TempFolder.make();
  const copies = names.map((name) => path.join(root, 'skills', name));
  for (const copy of copies) {
    fs.mkdirSync(copy, { recursive: true });
    fs.writeFileSync(path.join(copy, 'SKILL.md'), path.basename(copy));
  }
  const links = new ProjectSkillLinks(path.join(root, 'links'));
  return { root, copies, links, linksFolder: path.join(links.folder, '.claude', 'skills') };
}

// What each skill's file says, by the name that it's found under in folder.
function found(folder: string) {
  return Object.fromEntries(fs.readdirSync(folder).map((name) => [name, fs.readFileSync(path.join(folder, name, 'SKILL.md'), 'utf8')]));
}

test('each copy is found through a link by its name', () => {
  // Given
  const { links, copies, linksFolder } = copiesOf('deploy', 'review');

  // When
  links.set(copies);

  // Then
  assert.deepEqual(found(linksFolder), { deploy: 'deploy', review: 'review' });
});

test('a copy that loses its link stays as it was', () => {
  // Given
  const { root, copies, links } = copiesOf('deploy');
  links.set(copies);

  // When
  links.set([]);

  // Then
  assert.deepEqual(found(path.join(root, 'skills')), { deploy: 'deploy' });
});

test('a link that is right already stays, for a claude that watches it', () => {
  // Given
  const { copies, links, linksFolder } = copiesOf('deploy', 'review');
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
  const { copies, links, linksFolder } = copiesOf('deploy', 'review');
  const elsewhere = copiesOf('elsewhere').copies[0];
  fs.mkdirSync(path.join(linksFolder, 'deploy'), { recursive: true });
  fs.writeFileSync(path.join(linksFolder, 'deploy', 'SKILL.md'), 'mine');
  fs.symlinkSync(elsewhere, path.join(linksFolder, 'review'), 'junction');

  // When
  links.set(copies);

  // Then
  assert.deepEqual(found(linksFolder), { deploy: 'deploy', review: 'review' });
});

test('a link that leads nowhere, as once the project has been moved, is replaced', () => {
  // Given
  const { root, copies, links, linksFolder } = copiesOf('deploy');
  fs.mkdirSync(linksFolder, { recursive: true });
  fs.symlinkSync(path.join(root, 'moved', 'skills', 'deploy'), path.join(linksFolder, 'deploy'), 'junction');

  // When
  links.set(copies);

  // Then
  assert.deepEqual(found(linksFolder), { deploy: 'deploy' });
});

test('with nothing to link, no folder is made for the links', () => {
  // Given
  const { root, links } = copiesOf('deploy');

  // When
  links.set([]);

  // Then
  assert.deepEqual(fs.readdirSync(root), ['skills']);
});

test('only the links to the copies that are removed go', () => {
  // Given
  const { copies, links, linksFolder } = copiesOf('deploy', 'review');
  links.set(copies);

  // When
  for (const id of ['skills/deploy', 'plugins/review']) links.remove(id);

  // Then
  assert.deepEqual(found(linksFolder), { review: 'review' });
});

test("nothing goes from where a link in place of one of the links' folders leads", () => {
  // Given
  // For each of them, links with one in its place, to a folder that has a skill of yours where the
  // links would be.
  const linked = copiesOf().links.folders.map((_, level) => {
    const { links, linksFolder } = copiesOf();
    const [elsewhere, place] = [TempFolder.make(), links.folders[level]];
    const yours = path.join(elsewhere, path.relative(place, linksFolder), 'deploy');
    fs.mkdirSync(yours, { recursive: true });
    fs.mkdirSync(path.dirname(place), { recursive: true });
    fs.symlinkSync(elsewhere, place, 'junction');
    return { links, yours };
  });

  // When
  for (const { links } of linked) links.remove('skills/deploy');

  // Then
  assert.deepEqual(linked.filter(({ yours }) => !fs.existsSync(yours)), []);
});
