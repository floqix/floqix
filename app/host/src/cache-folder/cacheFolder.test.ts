// Tests for a folder whose unused folders are deleted (cacheFolder.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { CacheFolder } from './cacheFolder.ts';

// One with a folder for each name in used, last used that many days ago.
function cacheWith(used: Map<string, number>) {
  const root = TempFolder.make();
  for (const [name, days] of used) {
    const then = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    fs.mkdirSync(path.join(root, name));
    fs.writeFileSync(path.join(root, name, 'SKILL.md'), name);
    fs.utimesSync(path.join(root, name), then, then);
  }
  return new CacheFolder(root);
}

test("what hasn't been used for more than 30 days is deleted, and the rest stays", async () => {
  // Given
  const cache = cacheWith(new Map([['old', 31], ['recent', 29]]));

  // When
  await cache.deleteUnused();

  // Then
  assert.deepEqual(fs.readdirSync(cache.root), ['recent']);
});

test('what is used again counts from then on', async () => {
  // Given
  const cache = cacheWith(new Map([['old', 31], ['again', 31]]));
  cache.markUsed('again');

  // When
  await cache.deleteUnused();

  // Then
  assert.deepEqual(fs.readdirSync(cache.root), ['again']);
});

test('what a link leads to stays once the folder that the link is in is deleted', async () => {
  // Given
  const skill = path.join(TempFolder.make(), 'deploy');
  fs.mkdirSync(skill);
  fs.writeFileSync(path.join(skill, 'SKILL.md'), '# Deploy');
  const cache = cacheWith(new Map([['links', 0]]));
  fs.symlinkSync(skill, path.join(cache.root, 'links', 'deploy'), 'junction');
  const then = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
  fs.utimesSync(path.join(cache.root, 'links'), then, then);

  // When
  await cache.deleteUnused();

  // Then
  const left = { cache: fs.readdirSync(cache.root), skill: fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8') };
  assert.deepEqual(left, { cache: [], skill: '# Deploy' });
});

test('deleting what is unused makes nothing where there is no folder', async () => {
  // Given
  const root = path.join(TempFolder.make(), 'cache');

  // When
  await new CacheFolder(root).deleteUnused();

  // Then
  assert.equal(fs.existsSync(root), false);
});
