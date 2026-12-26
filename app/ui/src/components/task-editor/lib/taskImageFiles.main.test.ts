// Tests for the app's copies of the images you add to tasks (taskImageFiles.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { SavedTabs, TaskImage } from '../../../lib/bridge.ts';
import { TaskImageFiles } from './taskImageFiles.main.ts';

// The start of a PNG file, which is all that tells its kind.
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

// Images kept in a folder of the test's own.
function imageFiles(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'task-images-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return { folder, images: new TaskImageFiles(folder) };
}

// The saved sessions, with a task that has the images at paths, and a draft with those at
// draftPaths.
function saved(paths: string[], draftPaths: string[] = []): SavedTabs {
  const images = (list: string[]) => list.map((each): TaskImage => ({ name: 'bed.png', size: 12, path: each }));
  const task = { id: 1, name: 'Water the beds', description: '', projectId: null, status: 'none', priority: 'none', createdAt: 0 } as const;
  return { tabs: [], selectedId: 1, nextId: 2, projects: [], nextProjectId: 1, tasks: [{ ...task, images: images(paths) }], taskDraft: { name: '', description: '', projectId: null, images: images(draftPaths) } };
}

// Makes the image at file one that was added two days ago.
function age(file: string) {
  const then = new Date(Date.now() - 2 * 86_400_000);
  fs.utimesSync(path.dirname(file), then, then);
}

test('an image saved is read back as it was', async (t) => {
  // Given
  const { images } = imageFiles(t);

  // When
  const read = await images.read(await images.save(PNG));

  // Then
  assert.deepEqual(new Uint8Array(read ?? []), PNG);
});

test("a file that isn't an image isn't saved, whatever its name says", async (t) => {
  // Given
  const { images } = imageFiles(t);

  // When
  const saving = images.save(new TextEncoder().encode('Water the beds'));

  // Then
  await assert.rejects(saving, /it isn't a PNG, JPEG, GIF or WebP image/);
});

test('nothing is read but an image kept there', async (t) => {
  // Given
  const { folder, images } = imageFiles(t);
  const kept = await images.save(PNG);
  const beside = path.join(path.dirname(folder), `${path.basename(folder)}.png`);
  fs.writeFileSync(beside, PNG);
  t.after(() => fs.rmSync(beside));

  // When
  const read = await Promise.all([beside, path.join(kept, '..', '..', '..', path.basename(beside)), folder, 'image.png', 7].map((file) => images.read(file)));

  // Then
  assert.deepEqual(read, [undefined, undefined, undefined, undefined, undefined]);
});

test("images that no task has any more are deleted, but not a task's, the draft's or one just added", async (t) => {
  // Given
  const { images } = imageFiles(t);
  const ofTask = await images.save(PNG);
  const ofDraft = await images.save(PNG);
  const unused = await images.save(PNG);
  const justAdded = await images.save(PNG);
  for (const file of [ofTask, ofDraft, unused]) age(file);

  // When
  await images.deleteUnused(saved([ofTask], [ofDraft]));

  // Then
  assert.deepEqual([ofTask, ofDraft, unused, justAdded].map(fs.existsSync), [true, true, false, true]);
});

test("no image is deleted when the saved tasks couldn't be read", async (t) => {
  // Given
  const { images } = imageFiles(t);
  const kept = await images.save(PNG);
  age(kept);

  // When
  await images.deleteUnused(undefined);

  // Then
  assert.equal(fs.existsSync(kept), true);
});
