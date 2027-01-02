import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import type { ListedPage } from './interfaces/ListedPage.ts';
import { Pages } from './pages.ts';

const HOME = `# Docs

All of it.

## Get started

1. [Install](install.md): On Windows, macOS, or Linux.
2. [Start a session](install.md#start-a-session): Open a folder.

## In the app

The [notes](../../../docs/development.md) have the rest.

- [Hosts](hosts.md): Where Claude works, such as for its [tasks](tasks.md).
  - [SSH *hosts*](hosts/ssh-hosts.md)
  - [Ports](hosts.md#ports)
- [Tasks](tasks.md): Work for Claude.
- [Tests](../../../docs/development.md#tests)
- [Release notes](https://floqix.com/releases/)
`;

// The pages that HOME lists, or another home page.
function listedPages(t: TestContext, home = HOME) {
  const folder = new TempFolder(t).write('index.md', home);
  for (const file of ['install.md', 'hosts.md', 'hosts/ssh-hosts.md', 'tasks.md']) folder.write(file, `# ${file}\n\nA page.\n`);
  return folder;
}

// A listed page as its name, its file, and the same for its sub pages.
function summaryOf({ name, page, subpages }: ListedPage): unknown[] {
  return [name, page.file, ...subpages.map(summaryOf)];
}

test("has the pages in the home page's groups and order, each with its sub pages, without its other links", (t) => {
  // Given
  const folder = listedPages(t);

  // When
  const groups = new Pages(folder.path).groups.map(({ name, pages }) => ({ name, pages: pages.map(summaryOf) }));

  // Then
  assert.deepEqual(groups, [
    { name: 'Get started', pages: [['Install', 'install.md']] },
    { name: 'In the app', pages: [['Hosts', 'hosts.md', ['SSH hosts', 'hosts/ssh-hosts.md']], ['Tasks', 'tasks.md']] },
  ]);
});

test('has the pages before and after each, across the groups and into the sub pages', (t) => {
  // Given
  const pages = new Pages(listedPages(t).path);

  // When
  const neighbours = pages.all().map((page) => [pages.before(page)?.file, page.file, pages.after(page)?.file]);

  // Then
  assert.deepEqual(neighbours, [
    [undefined, 'index.md', 'install.md'],
    [undefined, 'install.md', 'hosts.md'],
    ['install.md', 'hosts.md', 'hosts/ssh-hosts.md'],
    ['hosts.md', 'hosts/ssh-hosts.md', 'tasks.md'],
    ['hosts/ssh-hosts.md', 'tasks.md', undefined],
  ]);
});

test('has the name of what each page is listed under', (t) => {
  // Given
  const pages = new Pages(listedPages(t).path);

  // When
  const places = pages.all().map((page) => [page.file, pages.placeOf(page)]);

  // Then
  assert.deepEqual(places, [
    ['index.md', ''],
    ['install.md', 'Get started'],
    ['hosts.md', 'In the app'],
    ['hosts/ssh-hosts.md', 'Hosts'],
    ['tasks.md', 'In the app'],
  ]);
});

test("fails on a page that the home page doesn't list", (t) => {
  // Given
  const folder = listedPages(t).write('hosts/containers.md', '# Containers\n\nA page.\n');

  // When
  const read = () => new Pages(folder.path);

  // Then
  assert.throws(read, /index\.md doesn't list hosts\/containers\.md/);
});

test("fails on a sub page that isn't in its parent's folder", (t) => {
  // Given
  const folder = listedPages(t, '# Docs\n\nAll of it.\n\n## In the app\n\n- [Tasks](tasks.md)\n  - [SSH hosts](hosts/ssh-hosts.md)\n');

  // When
  const read = () => new Pages(folder.path);

  // Then
  assert.throws(read, /hosts\/ssh-hosts\.md belongs in pages\/tasks\//);
});

test("fails on a page that's in a folder without being a sub page", (t) => {
  // Given
  const folder = listedPages(t, '# Docs\n\nAll of it.\n\n## In the app\n\n- [SSH hosts](hosts/ssh-hosts.md)\n');

  // When
  const read = () => new Pages(folder.path);

  // Then
  assert.throws(read, /hosts\/ssh-hosts\.md belongs in pages\/, /);
});
