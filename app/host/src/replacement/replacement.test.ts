// Tests for putting a file or a folder where another was (replacement.ts).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { Replacement } from './replacement.ts';

// A place in a folder of the test's own, with a folder there that has an old file in it.
function placeWithFolder() {
  const place = path.join(TempFolder.make(), 'deploy');
  fs.mkdirSync(place);
  fs.writeFileSync(path.join(place, 'old.md'), '');
  return place;
}

test('a folder takes the place of the one there, and nothing is left beside it', async () => {
  // Given
  const place = placeWithFolder();

  // When
  await Replacement.at(place, async (to) => {
    fs.mkdirSync(to);
    fs.writeFileSync(path.join(to, 'new.md'), '');
  });

  // Then
  assert.deepEqual(fs.readdirSync(path.dirname(place), { recursive: true }).sort(), ['deploy', path.join('deploy', 'new.md')]);
});

test('a file goes over the one there, without that being moved away first, so there is one to read all the while', async (t) => {
  // Given
  const place = path.join(TempFolder.make(), 'copies.json');
  fs.writeFileSync(place, 'old');
  // Each move goes well, as Windows could refuse one while its virus scanner has a file open.
  const rename = t.mock.method(fs.promises, 'rename', async () => {});

  // When
  await Replacement.at(place, (to) => fs.promises.writeFile(to, 'new'));

  // Then
  const moves = rename.mock.calls.map(({ arguments: [from, to] }) => ({ file: path.basename(String(from)), to }));
  assert.deepEqual(moves, [{ file: 'new', to: place }]);
});

test('a file takes the place of one that a program has open, which Windows lets nothing go over', async (t) => {
  // Given
  const place = path.join(TempFolder.make(), 'copies.json');
  fs.writeFileSync(place, 'old');
  const open = fs.openSync(place, 'r');
  t.after(() => fs.closeSync(open));

  // When
  await Replacement.at(place, (to) => fs.promises.writeFile(to, 'new'));

  // Then
  assert.equal(fs.readFileSync(place, 'utf8'), 'new');
});

test('several can put a file in one place at the same time, as two apps on one machine can', async () => {
  // Given
  const place = path.join(TempFolder.make(), 'CLAUDE.md');

  // When
  const put = await Promise.allSettled(Array.from({ length: 20 }, () => Replacement.at(place, (to) => fs.promises.writeFile(to, 'a note'))));

  // Then
  assert.deepEqual({ failed: put.filter(({ status }) => status === 'rejected'), holds: fs.readFileSync(place, 'utf8') }, { failed: [], holds: 'a note' });
});

test('what was there goes back when nothing can be put in its place', async () => {
  // Given
  const place = placeWithFolder();

  // When
  await Replacement.at(place, async () => {}).catch(() => {});

  // Then
  assert.deepEqual(fs.readdirSync(path.dirname(place), { recursive: true }).sort(), ['deploy', path.join('deploy', 'old.md')]);
});

test('it rejects with why nothing could be put there', async () => {
  // Given
  const place = placeWithFolder();

  // When
  const replacing = Replacement.at(place, async () => {});

  // Then
  await assert.rejects(replacing, { code: 'ENOENT' });
});
