// Tests for saving a picture pasted into the text box (Attachments.savePastedImage in
// attachments.main.ts), and for what a message with files attached says to claude
// (Attachments.messageContent). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { Attachments } from './attachments.main.ts';

// The 8 bytes every PNG file starts with, and a few more, standing in for a screenshot.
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
async function fileWith(t: TestContext, name: string, bytes: Uint8Array | string) {
  const folder = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'agentic-ide-test-'));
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

// Saves a pasted PNG as the text box does, and removes it once the test is over.
async function paste(t: TestContext) {
  const saved = await Attachments.savePastedImage('image/png', PNG);
  t.after(() => fs.promises.rm(path.dirname(saved), { recursive: true, force: true }));
  return saved;
}

test("a pasted picture is saved as image.png, out of Claude's reach until its message goes", async (t) => {
  const saved = await paste(t);
  assert.equal(path.basename(saved), 'image.png');
  assert.deepEqual(new Uint8Array(await fs.promises.readFile(saved)), PNG);
  assert.ok(isIn(Attachments.PASTED, saved));
  assert.ok(!isIn(Attachments.FOLDER, saved));
});

test('a JPEG keeps its type in its name', async (t) => {
  const saved = await Attachments.savePastedImage('image/jpeg', PNG);
  t.after(() => fs.promises.rm(path.dirname(saved), { recursive: true, force: true }));
  assert.equal(path.basename(saved), 'image.jpg');
});

test('two pastes are both kept', async (t) => {
  const first = await paste(t);
  const second = await paste(t);
  assert.notEqual(first, second);
  assert.ok(fs.existsSync(first));
  assert.ok(fs.existsSync(second));
});

test('pasted pictures go inside their message, ahead of its text, which says where they are', async (t) => {
  const copies = await Attachments.stage([await paste(t), await paste(t)]);
  t.after(() => fs.promises.rm(path.dirname(copies[0]), { recursive: true, force: true }));
  assert.deepEqual(copies.map((copy) => path.basename(copy)), ['image.png', 'image (2).png']);
  assert.ok(copies.every((copy) => isIn(Attachments.FOLDER, copy)));
  assert.deepEqual(await Attachments.messageContent('What does this show?', copies), [
    imageBlock('image/png', PNG),
    imageBlock('image/png', PNG),
    {
      type: 'text',
      text: `What does this show?\n\nAttached images (shown above, saved at these paths):\n- ${copies[0]}\n- ${copies[1]}`,
    },
  ]);
});

test('JPEG, GIF and WebP images go inside the message too', async (t) => {
  const files = [await fileWith(t, 'a.jpg', JPEG), await fileWith(t, 'b.gif', GIF), await fileWith(t, 'c.webp', WEBP)];
  const content = await Attachments.messageContent('', files);
  assert.deepEqual(content.slice(0, 3), [imageBlock('image/jpeg', JPEG), imageBlock('image/gif', GIF), imageBlock('image/webp', WEBP)]);
});

test('other files are listed for Claude to read, and a message without images is its text', async (t) => {
  const notes = await fileWith(t, 'notes.txt', 'hello');
  assert.equal(await Attachments.messageContent('Read this', [notes]), `Read this\n\nAttached files (read these files):\n- ${notes}`);
  assert.equal(await Attachments.messageContent('Just text', []), 'Just text');
});

test("an image's type comes from what's in it, not its name", async (t) => {
  const pngNamedJpg = await fileWith(t, 'photo.jpg', PNG);
  const notAnImage = await fileWith(t, 'fake.png', 'not a picture');
  assert.deepEqual(await Attachments.messageContent('', [pngNamedJpg, notAnImage]), [
    imageBlock('image/png', PNG),
    {
      type: 'text',
      text: `Attached images (shown above, saved at these paths):\n- ${pngNamedJpg}\n\nAttached files (read these files):\n- ${notAnImage}`,
    },
  ]);
});

test('images past 16 MB in all are listed for Claude to read instead', async (t) => {
  const big = new Uint8Array(12 * 1024 * 1024);
  big.set(PNG);
  const first = await fileWith(t, 'first.png', big);
  const second = await fileWith(t, 'second.png', big);
  const content = await Attachments.messageContent('', [first, second]);
  assert.ok(Array.isArray(content));
  assert.equal(content.length, 2);
  assert.equal(content[0].type, 'image');
  const text = content[1];
  assert.ok(text.type === 'text');
  assert.equal(
    text.text,
    `Attached images (shown above, saved at these paths):\n- ${first}\n\nAttached files (read these files):\n- ${second}`,
  );
});

test("anything but a picture Claude can read isn't saved", async () => {
  await assert.rejects(Attachments.savePastedImage('text/html', PNG), /Only a PNG, JPEG, GIF or WebP image can be pasted/);
  await assert.rejects(Attachments.savePastedImage('', PNG), /not this file/);
  // The page could send anything as the bytes, so the main process checks them.
  await assert.rejects(Attachments.savePastedImage('image/png', 'not bytes' as unknown as Uint8Array), /couldn't read the pasted image/);
});
