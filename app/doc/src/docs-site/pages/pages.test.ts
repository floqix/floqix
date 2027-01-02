import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Pages } from './pages.ts';

const HOME = `# Docs

All of it.

## Get started

1. [Install](install.md): On Windows, macOS, or Linux.
2. [Start a session](install.md#start-a-session): Open a folder.

## Features

The [guide](../../../docs/guide.md) has the rest.

- [Tasks](tasks.md): Work for Claude.
- [Sessions](../../../docs/guide.md#sessions)
- [Release notes](https://floqix.com/releases/)

## How-to guides

- [Connect a server](guides/ssh.md)
`;

// The pages that HOME lists.
function listedPages(t: TestContext) {
  const folder = new TempFolder(t).write('index.md', HOME);
  for (const file of ['install.md', 'tasks.md', 'guides/ssh.md']) folder.write(file, `# ${file}\n\nA page.\n`);
  return folder;
}

test("has the pages in the home page's groups and order, without its other links", (t) => {
  // Given
  const folder = listedPages(t);

  // When
  const groups = new Pages(folder.path).groups.map(({ name, pages }) => ({ name, files: pages.map(({ file }) => file) }));

  // Then
  assert.deepEqual(groups, [
    { name: 'Get started', files: ['install.md'] },
    { name: 'Features', files: ['tasks.md'] },
    { name: 'How-to guides', files: ['guides/ssh.md'] },
  ]);
});

test('has the pages before and after each, across the groups', (t) => {
  // Given
  const pages = new Pages(listedPages(t).path);

  // When
  const neighbours = pages.all().map((page) => [pages.before(page)?.file, page.file, pages.after(page)?.file]);

  // Then
  assert.deepEqual(neighbours, [
    [undefined, 'index.md', 'install.md'],
    [undefined, 'install.md', 'tasks.md'],
    ['install.md', 'tasks.md', 'guides/ssh.md'],
    ['tasks.md', 'guides/ssh.md', undefined],
  ]);
});

test("fails on a page that the home page doesn't list", (t) => {
  // Given
  const folder = listedPages(t).write('guides/docker.md', '# Docker\n\nA page.\n');

  // When
  const read = () => new Pages(folder.path);

  // Then
  assert.throws(read, /index\.md doesn't list guides\/docker\.md/);
});
