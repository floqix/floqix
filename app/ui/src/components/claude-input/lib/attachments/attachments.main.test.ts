// Tests for saving an image pasted into the text box (Attachments.savePastedImage in
// attachments.main.ts), and for what a message with files attached says to claude
// (Attachments.messageContent). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Attachments } from './attachments.main.ts';

// The 8 bytes every PNG file starts with, and a few more, as a mock of a screenshot.
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

// The first bytes of a JPEG, a GIF and a WebP image, and a few more.
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const GIF = Buffer.from('GIF89a and more', 'latin1');
const WEBP = Buffer.from('RIFF\x10\x00\x00\x00WEBPVP8 and more', 'latin1');

// The block a message carries for an image of the given type and bytes.
function imageBlock(type: string, bytes: Uint8Array) {
  return { type: 'image', source: { type: 'base64', media_type: type, data: Buffer.from(bytes).toString('base64') } };
}

// Writes a file named name with the given bytes in a folder of its own, removed once the
// test is over.
async function fileWith(t: TestContext, name: string, bytes: Parameters<typeof fs.promises.writeFile>[1]) {
  const folder = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'floqix-test-'));
  t.after(() => fs.promises.rm(folder, { recursive: true, force: true }));
  const file = path.join(folder, name);
  await fs.promises.writeFile(file, bytes);
  return file;
}

// Whether file is somewhere in folder.
function isIn(folder: string, file: string) {
  const relative = path.relative(folder, file);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

// Saves an image of the given type pasted, a PNG's bytes, as the text box does, and
// removes it once the test is over.
async function paste(t: TestContext, type = 'image/png') {
  const saved = await Attachments.savePastedImage(type, PNG);
  t.after(() => fs.promises.rm(path.dirname(saved), { recursive: true, force: true }));
  return saved;
}

// Copies the files attached to a message where Claude can read them, as the app does
// when the message goes, and removes the copies once the test is over.
async function stage(t: TestContext, files: string[]) {
  const copies = await Attachments.stage(files);
  t.after(() => fs.promises.rm(path.dirname(copies[0]), { recursive: true, force: true }));
  return copies;
}

test('a pasted image is saved as image.png', async (t) => {
  // Given
  const type = 'image/png';

  // When
  const saved = await paste(t, type);

  // Then
  assert.equal(path.basename(saved), 'image.png');
});

test('a pasted image is saved with the bytes pasted', async (t) => {
  // Given
  const type = 'image/png';

  // When
  const saved = await paste(t, type);

  // Then
  assert.deepEqual(new Uint8Array(await fs.promises.readFile(saved)), PNG);
});

test('a pasted image is kept with the images pasted until its message goes', async (t) => {
  // Given
  const type = 'image/png';

  // When
  const saved = await paste(t, type);

  // Then
  assert.ok(isIn(Attachments.PASTED, saved));
});

test("a pasted image is out of Claude's reach until its message goes", async (t) => {
  // Given
  const type = 'image/png';

  // When
  const saved = await paste(t, type);

  // Then
  assert.ok(!isIn(Attachments.FOLDER, saved));
});

test('a JPEG keeps its type in its name', async (t) => {
  // Given
  const type = 'image/jpeg';

  // When
  const saved = await paste(t, type);

  // Then
  assert.equal(path.basename(saved), 'image.jpg');
});

test('a second paste is saved apart from the first', async (t) => {
  // Given
  const first = await paste(t);

  // When
  const second = await paste(t);

  // Then
  assert.notEqual(second, first);
});

test('two pastes are both kept', async (t) => {
  // Given
  const first = await paste(t);

  // When
  const second = await paste(t);

  // Then
  assert.deepEqual([first, second].map((file) => fs.existsSync(file)), [true, true]);
});

test('two images pasted on one message are both attached, the second as image (2).png', async (t) => {
  // Given
  const pasted = [await paste(t), await paste(t)];

  // When
  const copies = await stage(t, pasted);

  // Then
  assert.deepEqual(copies.map((copy) => path.basename(copy)), ['image.png', 'image (2).png']);
});

test('images attached to a message are copied where Claude can read them', async (t) => {
  // Given
  const pasted = [await paste(t), await paste(t)];

  // When
  const copies = await stage(t, pasted);

  // Then
  assert.ok(copies.every((copy) => isIn(Attachments.FOLDER, copy)));
});

test('pasted images go inside their message, ahead of its text, which says where they are', async (t) => {
  // Given
  const copies = await stage(t, [await paste(t), await paste(t)]);

  // When
  const content = await Attachments.messageContent('What does this show?', copies);

  // Then
  const expected = [
    imageBlock('image/png', PNG),
    imageBlock('image/png', PNG),
    {
      type: 'text',
      text: `What does this show?\n\nAttached images (shown above, saved at these paths):\n- ${copies[0]}\n- ${copies[1]}`,
    },
  ];
  assert.deepEqual(content, expected);
});

test('JPEG, GIF and WebP images go inside the message too', async (t) => {
  // Given
  const files = [await fileWith(t, 'a.jpg', JPEG), await fileWith(t, 'b.gif', GIF), await fileWith(t, 'c.webp', WEBP)];

  // When
  const content = await Attachments.messageContent('', files);

  // Then
  const expected = [imageBlock('image/jpeg', JPEG), imageBlock('image/gif', GIF), imageBlock('image/webp', WEBP)];
  assert.deepEqual(content.slice(0, 3), expected);
});

test('other files are listed for Claude to read', async (t) => {
  // Given
  const notes = await fileWith(t, 'notes.txt', 'hello');

  // When
  const content = await Attachments.messageContent('Read this', [notes]);

  // Then
  assert.equal(content, `Read this\n\nAttached files (read these files):\n- ${notes}`);
});

test('a message without files is its text', async () => {
  // Given
  const files: string[] = [];

  // When
  const content = await Attachments.messageContent('Just text', files);

  // Then
  assert.equal(content, 'Just text');
});

test("an image's type comes from what's in it, not its name", async (t) => {
  // Given
  const pngNamedJpg = await fileWith(t, 'photo.jpg', PNG);
  const notAnImage = await fileWith(t, 'fake.png', 'not an image');

  // When
  const content = await Attachments.messageContent('', [pngNamedJpg, notAnImage]);

  // Then
  const expected = [
    imageBlock('image/png', PNG),
    {
      type: 'text',
      text: `Attached images (shown above, saved at these paths):\n- ${pngNamedJpg}\n\nAttached files (read these files):\n- ${notAnImage}`,
    },
  ];
  assert.deepEqual(content, expected);
});

test('images past 16 MB in all are listed for Claude to read instead', async (t) => {
  // Given
  const big = new Uint8Array(12 * 1024 * 1024);
  big.set(PNG);
  const first = await fileWith(t, 'first.png', big);
  const second = await fileWith(t, 'second.png', big);

  // When
  const content = await Attachments.messageContent('', [first, second]);

  // Then
  const expected = [
    imageBlock('image/png', big),
    {
      type: 'text',
      text: `Attached images (shown above, saved at these paths):\n- ${first}\n\nAttached files (read these files):\n- ${second}`,
    },
  ];
  assert.deepEqual(content, expected);
});

test("a file that isn't an image Claude can read isn't saved", async () => {
  // Given
  const type = 'text/html';

  // When
  const saving = Attachments.savePastedImage(type, PNG);

  // Then
  await assert.rejects(saving, /Only a PNG, JPEG, GIF or WebP image can be pasted/);
});

test("a paste with no type isn't saved", async () => {
  // Given
  const type = '';

  // When
  const saving = Attachments.savePastedImage(type, PNG);

  // Then
  await assert.rejects(saving, /not this file/);
});

test("a paste that isn't bytes isn't saved", async () => {
  // Given
  // The page could send anything as the bytes, so the main process checks them.
  const bytes = 'not bytes' as unknown as Uint8Array;

  // When
  const saving = Attachments.savePastedImage('image/png', bytes);

  // Then
  await assert.rejects(saving, /couldn't read the pasted image/);
});
