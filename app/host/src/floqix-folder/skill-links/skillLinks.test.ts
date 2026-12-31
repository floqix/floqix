import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { SkillLinks } from './skillLinks.ts';

test('a project has its links at the same path each time, as Claude goes on using it in a conversation', () => {
  // Given
  const root = TempFolder.make();
  const before = new SkillLinks(root, 'this-app').of(1);

  // When
  const after = new SkillLinks(root, 'this-app').of(1);

  // Then
  assert.equal(after.folder, before.folder);
});

test("each project in a folder has links of its own, and so has another app's by the same ID", () => {
  // Given
  const root = TempFolder.make();
  const [thisApp, anotherApp] = ['this-app', 'another-app'].map((app) => new SkillLinks(root, app));

  // When
  const folders = [thisApp.of(1), thisApp.of(2), anotherApp.of(1)].map(({ folder }) => folder);

  // Then
  assert.equal(new Set(folders).size, 3);
});

test('the links are in the folder, whatever the app gives as its ID', () => {
  // Given
  const root = TempFolder.make();
  const links = new SkillLinks(root, '../../elsewhere');

  // When
  const { folder } = links.of(1);

  // Then
  assert.match(path.relative(root, folder), /^links[\\/][0-9a-f]{12}[\\/]\.floqix$/);
});

test('a copy that is removed loses its link in every project', () => {
  // Given
  const root = TempFolder.make();
  const copy = path.join(root, 'skills', 'deploy');
  fs.mkdirSync(copy, { recursive: true });
  const links = new SkillLinks(root, 'this-app');
  const projects = [links.of(1), links.of(2), new SkillLinks(root, 'another-app').of(1)];
  for (const project of projects) project.set([copy]);

  // When
  links.remove('skills/deploy');

  // Then
  assert.deepEqual(projects.map(({ folder }) => fs.readdirSync(path.join(folder, '.claude', 'skills'))), [[], [], []]);
});
