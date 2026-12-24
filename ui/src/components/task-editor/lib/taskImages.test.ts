// Tests for the images of a task as you add and remove them on its page (taskImages.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TaskImage } from '../../../lib/bridge.ts';
import { TaskImages } from './taskImages.ts';

const MB = 1024 * 1024;

// Keeps each image at /kept/ and its name, as the main process would.
const save = async ({ name }: File) => ({ path: `/kept/${name}`, name });

// A task's images, starting with those given, with each change as it was handed on (saves).
function taskImages(images: TaskImage[] = []) {
  const saves: string[][] = [];
  return { saves, images: new TaskImages(images, (list) => saves.push(list.map((image) => image.name))) };
}

// A file of size bytes, a PNG unless type says otherwise.
function file(name: string, size = 1, type = 'image/png') {
  return new File([new Uint8Array(size)], name, { type });
}

// Resolves once every image added is kept.
function added(images: TaskImages) {
  return new Promise<void>((resolve) => images.whenAdded(resolve));
}

test('images are added after those there, in the order you added them', async () => {
  // Given
  const { images, saves } = taskImages([{ name: 'plan.png', size: 1, path: '/kept/plan.png' }]);

  // When
  images.add([file('beds.png'), file('shed.png')], save);
  images.add([file('hose.png')], save);
  await added(images);

  // Then
  assert.deepEqual(saves.at(-1), ['plan.png', 'beds.png', 'shed.png', 'hose.png']);
});

test("a file that isn't an image is left out, and the page says so", async () => {
  // Given
  const { images } = taskImages();

  // When
  images.add([file('rota.pdf', 1, 'application/pdf'), file('beds.png')], save);
  await added(images);

  // Then
  const now = { names: images.list().map((image) => image.name), problem: images.problem() };
  assert.deepEqual(now, { names: ['beds.png'], problem: "Couldn't add rota.pdf. Add a PNG, JPEG, GIF or WebP image." });
});

test("an image there's no room for is left out, and the page says so", async () => {
  // Given
  const { images } = taskImages([{ name: 'plan.png', size: 10 * MB, path: '/kept/plan.png' }]);

  // When
  images.add([file('beds.png', 7 * MB), file('shed.png', 6 * MB)], save);
  await added(images);

  // Then
  const now = { names: images.list().map((image) => image.name), problem: images.problem() };
  assert.deepEqual(now, { names: ['plan.png', 'shed.png'], problem: "Couldn't add beds.png. A task's images can be 16 MB in all." });
});

test('what goes on with the task waits for its images, and goes once, however often you ask', async () => {
  // Given
  const { images } = taskImages();
  const created: number[] = [];
  images.add([file('beds.png')], save);

  // When
  images.whenAdded(() => created.push(images.list().length));
  images.whenAdded(() => created.push(images.list().length));
  await new Promise((resolve) => setTimeout(resolve, 20));

  // Then
  assert.deepEqual(created, [1]);
});

test('an image still on its way when you cancel is dropped', async () => {
  // Given
  const { images, saves } = taskImages();
  images.add([file('beds.png')], save);

  // When
  images.discard();
  await added(images);

  // Then
  assert.deepEqual(saves, []);
});
