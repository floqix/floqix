// Tests for reading the page of a preview Claude made (previewPages.main.ts), from files in
// a temporary folder. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { PreviewPages } from './previewPages.main.ts';

// A mockup as Claude writes one: a page with its styles in it.
const PAGE = '<!doctype html>\n<html><head><style>h1 { margin: 0; }</style></head><body><h1>Pricing</h1></body></html>\n';

// A folder for a test's files, removed once the test is over.
function scratch(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-preview-pages-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5 }));
  return folder;
}

test('a page is read from its file as it holds it now', async (t) => {
  // Given
  const file = path.join(scratch(t), 'pricing.html');
  fs.writeFileSync(file, PAGE);

  // When
  const page = await PreviewPages.read(file);

  // Then
  assert.deepEqual(page, { html: PAGE });
});

test('a file whose name ends in .htm, in capitals, is a page too', async (t) => {
  // Given
  const file = path.join(scratch(t), 'PRICING.HTM');
  fs.writeFileSync(file, PAGE);

  // When
  const page = await PreviewPages.read(file);

  // Then
  assert.deepEqual(page, { html: PAGE });
});

test("a page that isn't there is not found", async (t) => {
  // Given
  const file = path.join(scratch(t), 'gone.html');

  // When
  const page = await PreviewPages.read(file);

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test('a folder named as a page is not found', async (t) => {
  // Given
  const folder = path.join(scratch(t), 'mockups.html');
  fs.mkdirSync(folder);

  // When
  const page = await PreviewPages.read(folder);

  // Then
  assert.deepEqual(page, { unavailable: 'not-found' });
});

test("a page bigger than the panel shows isn't read", async (t) => {
  // Given
  const file = path.join(scratch(t), 'huge.html');
  fs.writeFileSync(file, '');
  fs.truncateSync(file, 21 * 1024 * 1024);

  // When
  const page = await PreviewPages.read(file);

  // Then
  assert.deepEqual(page, { unavailable: 'too-big' });
});

test("what isn't an absolute path to a page isn't read: another kind of file, a path from somewhere, or no path", async (t) => {
  // Given
  const folder = scratch(t);
  const notes = path.join(folder, 'notes.md');
  fs.writeFileSync(notes, '# Notes\n');
  const asked: unknown[] = [notes, 'mockups/pricing.html', 42];

  // When
  const pages = await Promise.all(asked.map((file) => PreviewPages.read(file)));

  // Then
  assert.deepEqual(
    pages,
    asked.map(() => ({ unavailable: 'not-a-page' })),
  );
});
