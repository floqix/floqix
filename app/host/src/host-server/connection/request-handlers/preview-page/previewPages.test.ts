// Tests for reading the pages Claude makes on a host (previewPages.ts), from files in a
// temporary folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../../../test-helpers/tempFolder.ts';
import { PreviewPages } from './previewPages.ts';

const PAGE = '<!doctype html>\n<h1>Pricing: 10 €</h1>\n';

test('a page is read from its file, whatever the case of its name', async () => {
  // Given
  const file = path.join(TempFolder.make(), 'PRICING.HTM');
  fs.writeFileSync(file, PAGE);

  // When
  const page = await PreviewPages.read(file);

  // Then
  assert.deepEqual(page, { html: PAGE });
});

test("a file that isn't there, and a folder named as a page, aren't found", async () => {
  // Given
  const folder = TempFolder.make();
  const mockups = path.join(folder, 'mockups.html');
  fs.mkdirSync(mockups);

  // When
  const pages = await Promise.all([path.join(folder, 'gone.html'), mockups].map((file) => PreviewPages.read(file)));

  // Then
  assert.deepEqual(pages, [{ unavailable: 'not-found' }, { unavailable: 'not-found' }]);
});

test("a page over 20 MB isn't read", async () => {
  // Given
  const file = path.join(TempFolder.make(), 'huge.html');
  fs.writeFileSync(file, '');
  fs.truncateSync(file, 21 * 1024 * 1024);

  // When
  const page = await PreviewPages.read(file);

  // Then
  assert.deepEqual(page, { unavailable: 'too-big' });
});

test("another kind of file, and a path that isn't absolute, aren't read", async () => {
  // Given
  const key = path.join(TempFolder.make(), 'id_ed25519');
  fs.writeFileSync(key, 'private');

  // When
  const pages = await Promise.all([key, 'mockups/pricing.html'].map((file) => PreviewPages.read(file)));

  // Then
  assert.deepEqual(pages, [{ unavailable: 'not-a-page' }, { unavailable: 'not-a-page' }]);
});
