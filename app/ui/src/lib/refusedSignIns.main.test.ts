import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { RefusedSignIns } from './refusedSignIns.main.ts';

// A folder of the test's own, as the app's data folder, deleted once the test is done.
function dataFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-refused-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

test('no host has refused the sign-in before one does', (t) => {
  // Given
  const refused = new RefusedSignIns(dataFolder(t));

  // When
  const has = refused.has(1);

  // Then
  assert.equal(has, false);
});

test('the app that opens next has a host that refused the sign-in', (t) => {
  // Given
  const folder = dataFolder(t);
  new RefusedSignIns(folder).add(1);

  // When
  const has = new RefusedSignIns(folder).has(1);

  // Then
  assert.equal(has, true);
});

test('the app that opens next has none where the sign-in works again', (t) => {
  // Given
  const folder = dataFolder(t);
  const refused = new RefusedSignIns(folder);
  refused.add(0);
  refused.add(1);
  refused.remove(1);

  // When
  const next = new RefusedSignIns(folder);

  // Then
  assert.deepEqual([0, 1].map((id) => next.has(id)), [true, false]);
});

test('a host that refused the sign-in is known while the app runs, even when that can’t be kept', (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  // A file is where the folder should be, so nothing can be written there.
  const notAFolder = path.join(dataFolder(t), 'file');
  fs.writeFileSync(notAFolder, '');
  const refused = new RefusedSignIns(notAFolder);

  // When
  refused.add(1);

  // Then
  assert.equal(refused.has(1), true);
});
