import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Pages } from '../pages/pages.ts';
import { Repository } from '../repository.ts';
import { PageLinks } from './pageLinks.ts';

// Where a link goes from hosts/ssh-hosts.md, in a repository that has that page, its parent, tasks.md and
// a file that isn't a page, docs/development.md.
function urlOf(t: TestContext, target: string) {
  const repository = new TempFolder(t)
    .write('docs/development.md', '# Working on it\n\n## Tests\n')
    .write('pages/index.md', '# Docs\n\nAll.\n\n## Pages\n\n- [Tasks](tasks.md)\n- [Hosts](hosts.md)\n  - [SSH hosts](hosts/ssh-hosts.md)\n')
    .write('pages/tasks.md', '# Tasks\n\nWork.\n\n## Statuses\n')
    .write('pages/hosts.md', '# Hosts\n\nMachines.\n')
    .write('pages/hosts/ssh-hosts.md', '# SSH\n\nHosts.\n\n## What you need\n').path;
  const pages = new Pages(join(repository, 'pages'));
  const page = pages.find('hosts/ssh-hosts.md') ?? pages.home;
  return new PageLinks(page, pages, new Repository(repository)).urlOf(target);
}

test("goes to another page, or a heading on it, where it's published", (t) => {
  // Given
  const targets = ['../tasks.md', '../tasks.md#statuses', '../index.md'];

  // When
  const urls = targets.map((target) => urlOf(t, target));

  // Then
  assert.deepEqual(urls, ['../../tasks/', '../../tasks/#statuses', '../../']);
});

test('goes to a heading on the same page without loading it again', (t) => {
  // Given
  const target = '#what-you-need';

  // When
  const url = urlOf(t, target);

  // Then
  assert.equal(url, '#what-you-need');
});

test("goes to GitHub for the repository's other files", (t) => {
  // Given
  const target = '../../docs/development.md#tests';

  // When
  const url = urlOf(t, target);

  // Then
  assert.equal(url, 'https://github.com/floqix/floqix/blob/main/docs/development.md#tests');
});

test('leaves a link to another website as it is', (t) => {
  // Given
  const target = 'https://docs.docker.com/get-started/#install';

  // When
  const url = urlOf(t, target);

  // Then
  assert.equal(url, target);
});

test("fails on a heading that the page doesn't have", (t) => {
  // Given
  const target = '../tasks.md#priorities';

  // When
  const find = () => urlOf(t, target);

  // Then
  assert.throws(find, /hosts\/ssh-hosts\.md links to \.\.\/tasks\.md#priorities, but tasks\.md has no such heading/);
});

test("fails on a file that isn't there", (t) => {
  // Given
  const target = '../docker.md';

  // When
  const find = () => urlOf(t, target);

  // Then
  assert.throws(find, /There's no pages\/docker\.md in the repository/);
});

test("fails on a heading that one of the repository's other files doesn't have", (t) => {
  // Given
  const target = '../../docs/development.md#hosts';

  // When
  const find = () => urlOf(t, target);

  // Then
  assert.throws(find, /docs\/development\.md has no heading with the anchor #hosts/);
});
