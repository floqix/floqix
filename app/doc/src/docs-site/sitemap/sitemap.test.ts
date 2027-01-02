import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Sitemap } from './sitemap.ts';

test("adds its pages after the website's own", (t) => {
  // Given
  const home = '  <url><loc>https://floqix.com/</loc></url>\n';
  const file = join(new TempFolder(t).write('sitemap.xml', `<urlset>\n${home}</urlset>\n`).path, 'sitemap.xml');
  const sitemap = new Sitemap(file);
  sitemap.add('https://floqix.com/docs/', '2027-01-01');

  // When
  sitemap.save();

  // Then
  const docs = '  <url><loc>https://floqix.com/docs/</loc><lastmod>2027-01-01</lastmod></url>\n';
  assert.equal(readFileSync(file, 'utf8'), `<urlset>\n${home}${docs}</urlset>\n`);
});

test('makes no sitemap for a website without one', (t) => {
  // Given
  const file = join(new TempFolder(t).path, 'sitemap.xml');
  const sitemap = new Sitemap(file);
  sitemap.add('https://floqix.com/docs/', '2027-01-01');

  // When
  sitemap.save();

  // Then
  assert.equal(existsSync(file), false);
});
