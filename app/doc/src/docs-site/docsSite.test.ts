// The documentation itself, as it's written: the other tests here are of pages made up for them.
import assert from 'node:assert/strict';
import { cpSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { PanelPage } from '../../../ui/src/lib/panel-pages/panelPage.ts';
import { PanelPages } from '../../../ui/src/lib/panel-pages/panelPages.ts';
import type { SearchEntry } from '../browser/search-box/search-index/interfaces/SearchEntry.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { DocsSite } from './docsSite.ts';
import { Pages } from './pages/pages.ts';

const REPOSITORY = join(import.meta.dirname, '..', '..', '..', '..');
const FOLDER = join(REPOSITORY, 'app', 'doc');
// As much of a description as a search engine shows under a page's title.
const DESCRIPTION_LENGTH = 160;
// The pages of the app that have no page of their own here, and the name of the one that they're on: a
// session's chat, a project's page, and the pages that the Tasks page opens in its place.
const ON_ANOTHER_PAGE = new Map([
  [PanelPages.CHAT, 'Sessions'],
  [PanelPages.PROJECT, 'Projects'],
  [PanelPages.TASK, 'Tasks'],
  [PanelPages.NEW_TASK, 'Tasks'],
]);

function filesIn(folder: string) {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' });
}

// Whether a link on a page, such as ../tasks/#what-you-can-set, goes to a file of the website that's
// there, and to an element that's on it.
function isThere(page: string, link: string) {
  const [path, anchor] = link.split('#');
  const target = path ? join(dirname(page), path) : page;
  const file = path.endsWith('/') ? join(target, 'index.html') : target;
  return existsSync(file) && (!anchor || readFileSync(file, 'utf8').includes(` id="${anchor}"`));
}

// What the page in this file links to or loads, of the website's own files.
function linksOn(page: string) {
  return [...readFileSync(page, 'utf8').matchAll(/ (?:href|src|srcset)="([^":]*)"/g)].map(([, link]) => link);
}

test("links only to what's there, on each page and in the search", (t) => {
  // Given
  const website = new TempFolder(t).path;
  cpSync(join(REPOSITORY, 'site'), website, { recursive: true });
  const docs = join(website, 'docs');

  // When
  new DocsSite(REPOSITORY).writeTo(website);

  // Then
  const pages = filesIn(docs).filter((file) => file.endsWith('.html'));
  const broken = pages.flatMap((page) => linksOn(join(docs, page)).filter((link) => !isThere(join(docs, page), link)).map((link) => `${page}: ${link}`));
  // search.json is what the build wrote, an entry for each thing that the search finds. Those of the
  // guide are on GitHub.
  const entries = JSON.parse(readFileSync(join(docs, 'search.json'), 'utf8')) as SearchEntry[];
  const lost = entries.map(({ url }) => url).filter((url) => !url.startsWith('https:') && !isThere(join(docs, 'index.html'), url));
  assert.deepEqual({ broken, lost }, { broken: [], lost: [] });
});

test("has a page for each of the app's, with its name there", () => {
  // Given
  const appPages = Object.values(PanelPages).filter((page): page is PanelPage => page instanceof PanelPage);
  const names = appPages.map((page) => ON_ANOTHER_PAGE.get(page) ?? page.title);

  // When
  const { groups } = new Pages(join(FOLDER, 'pages'));

  // Then
  const inTheApp = groups.find(({ name }) => name === 'In the app')?.pages.map(({ name }) => name);
  assert.deepEqual(new Set(inTheApp), new Set(names));
});

test('says what each page is about in as few words as a search result shows', () => {
  // Given
  const pages = new Pages(join(FOLDER, 'pages'));

  // When
  const descriptions = pages.all().map((page) => page.lead);

  // Then
  assert.deepEqual(descriptions.filter((description) => description.length > DESCRIPTION_LENGTH), []);
});

test('has each of its pictures on a page', () => {
  // Given
  const pages = new Pages(join(FOLDER, 'pages'));
  const pictures = filesIn(join(FOLDER, 'images')).map((file) => `images/${file}`);

  // When
  const shown = pages.all().flatMap((page) => page.pictures);

  // Then
  // A page shows the one for narrow screens wherever it shows the other (see Picture).
  const unused = pictures.filter((picture) => !shown.includes(picture.replace('-narrow.webp', '.webp')));
  assert.deepEqual(unused, []);
});
