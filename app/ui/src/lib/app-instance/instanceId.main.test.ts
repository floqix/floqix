import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../../../host/src/test-helpers/tempFolder.ts';
import { InstanceId } from './instanceId.main.ts';

// An ID, as the class makes them.
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

test('a copy of the app has the same ID each time it starts', () => {
  // Given
  const folder = TempFolder.make();
  const before = InstanceId.inFolder(folder);

  // When
  const after = InstanceId.inFolder(folder);

  // Then
  assert.equal(after, before);
});

test('two copies of the app, each with a data folder of its own, have an ID each', () => {
  // Given
  const folders = [TempFolder.make(), TempFolder.make()];

  // When
  const ids = folders.map(InstanceId.inFolder);

  // Then
  assert.equal(new Set(ids).size, 2);
});

test('a copy of the app whose data folder takes no files, as when the disk is full, has an ID all the same', () => {
  // Given
  const folder = path.join(TempFolder.make(), 'data');
  // A file in its place, which has every write there fail on each system.
  fs.writeFileSync(folder, '');

  // When
  const id = InstanceId.inFolder(folder);

  // Then
  assert.match(id, ID);
});

test("an ID that the app didn't make is replaced", () => {
  // Given
  const folder = TempFolder.make();
  fs.writeFileSync(path.join(folder, 'instance.json'), JSON.stringify({ id: 'mine' }));

  // When
  const id = InstanceId.inFolder(folder);

  // Then
  assert.match(id, ID);
});
