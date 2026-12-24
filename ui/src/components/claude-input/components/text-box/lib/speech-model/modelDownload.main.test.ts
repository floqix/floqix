// Tests for the download of the speech model's files (modelDownload.main.ts), which nothing
// here sends over the network. npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import type { ModelFile } from './ModelFile.main.ts';
import { ModelDownload } from './modelDownload.main.ts';

// A folder of the test's own to download into, removed once the test is over.
function modelFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-model-download-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// A file of a model that holds content, at a URL named after it.
function fileOf(name: string, content: string): ModelFile {
  return { name, url: `https://models.test/${name}`, bytes: content.length, sha256: crypto.createHash('sha256').update(content).digest('hex') };
}

// What's in folder: each file's content, by its name.
function contents(folder: string) {
  return Object.fromEntries(fs.readdirSync(folder).map((name) => [name, fs.readFileSync(path.join(folder, name), 'utf8')]));
}

const ENCODER = fileOf('encoder.onnx', 'what hears');
const DECODER = fileOf('decoder.onnx', 'what writes');

// Answers a request for a URL with the file there.
async function get(url: string) {
  return new Response({ [ENCODER.url]: 'what hears', [DECODER.url]: 'what writes' }[url]);
}

test('saves every file under its name', async (t) => {
  // Given
  const folder = modelFolder(t);
  const download = new ModelDownload(folder, [ENCODER, DECODER], get, () => {});

  // When
  await download.run();

  // Then
  assert.deepEqual(contents(folder), { 'encoder.onnx': 'what hears', 'decoder.onnx': 'what writes' });
});

test('counts what has come, with what was there already', async (t) => {
  // Given
  const folder = modelFolder(t);
  fs.writeFileSync(path.join(folder, 'encoder.onnx'), 'what hears');
  const counts: number[] = [];
  const download = new ModelDownload(folder, [ENCODER, DECODER], get, () => counts.push(download.receivedBytes()));

  // When
  await download.run();

  // Then
  assert.deepEqual(counts, [10, 21]);
});

test('finds the files that are corrupted', async (t) => {
  // Given
  const folder = modelFolder(t);
  fs.writeFileSync(path.join(folder, 'encoder.onnx'), 'what hears');
  fs.writeFileSync(path.join(folder, 'decoder.onnx'), 'what wri');

  // When
  const corrupted = await ModelDownload.corrupted(folder, [ENCODER, DECODER]);

  // Then
  assert.deepEqual(corrupted, [DECODER]);
});

test('removes a file that is corrupted', async (t) => {
  // Given
  const folder = modelFolder(t);
  fs.writeFileSync(path.join(folder, 'encoder.onnx'), 'what hears');
  fs.writeFileSync(path.join(folder, 'decoder.onnx'), 'what wri');

  // When
  await ModelDownload.removeCorrupted(folder, [ENCODER, DECODER]);

  // Then
  assert.deepEqual(contents(folder), { 'encoder.onnx': 'what hears' });
});

test("finds nothing to remove of a model that isn't there", async (t) => {
  // Given
  const folder = path.join(modelFolder(t), 'speech-model');

  // When
  await ModelDownload.removeCorrupted(folder, [ENCODER, DECODER]);

  // Then
  assert.equal(fs.existsSync(folder), false);
});

test('keeps the files that come while it looks for corrupted ones', async (t) => {
  // Given
  const folder = modelFolder(t);
  const files = Array.from({ length: 50 }, (_, index) => fileOf(`${index}.onnx`, 'what hears'));

  // When
  // They come one after another while it looks for them all, as a download's do.
  const looking = files.map((file) => ModelDownload.removeCorrupted(folder, [file]));
  for (const file of files) {
    fs.writeFileSync(path.join(folder, file.name), 'what hears');
    await setImmediate();
  }
  await Promise.all(looking);

  // Then
  assert.equal(ModelDownload.isComplete(folder, files), true);
});

test("doesn't ask for a file that's there already", async (t) => {
  // Given
  const folder = modelFolder(t);
  fs.writeFileSync(path.join(folder, 'encoder.onnx'), 'what hears');
  const asked: string[] = [];
  const download = new ModelDownload(folder, [ENCODER, DECODER], (url) => (asked.push(url), get(url)), () => {});

  // When
  await download.run();

  // Then
  assert.deepEqual(asked, [DECODER.url]);
});

test("fails when a file isn't the one it should be", async (t) => {
  // Given
  const download = new ModelDownload(modelFolder(t), [ENCODER], async () => new Response('something else'), () => {});

  // When
  const running = download.run();

  // Then
  await assert.rejects(running, /isn't the file it should be/);
});

test("keeps nothing of a file that isn't the one it should be", async (t) => {
  // Given
  const folder = modelFolder(t);
  const download = new ModelDownload(folder, [ENCODER], async () => new Response('something else'), () => {});

  // When
  await download.run().catch(() => {});

  // Then
  assert.deepEqual(contents(folder), {});
});

test('fails when the URL has no file', async (t) => {
  // Given
  const download = new ModelDownload(modelFolder(t), [ENCODER], async () => new Response('Not found', { status: 404 }), () => {});

  // When
  const running = download.run();

  // Then
  await assert.rejects(running, /answered 404/);
});

test('keeps only the files that were whole when it was cancelled', async (t) => {
  // Given
  const folder = modelFolder(t);
  const half = ({ signal }: RequestInit) =>
    new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('what'));
        signal?.addEventListener('abort', () => controller.error(new Error('cancelled')));
      },
    });
  const download = new ModelDownload(
    folder,
    [ENCODER, DECODER],
    async (url, options) => (url === ENCODER.url ? get(url) : new Response(half(options))),
    () => download.receivedBytes() > ENCODER.bytes && download.cancel(),
  );

  // When
  await download.run().catch(() => {});

  // Then
  assert.deepEqual(contents(folder), { 'encoder.onnx': 'what hears' });
});
