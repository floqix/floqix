import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Pages } from '../pages/pages.ts';
import { Redirects } from './redirects.ts';

// The redirects of a documentation with the pages hosts.md and hosts/ssh-hosts.md, where pages have
// moved as the text of redirects.json says.
function redirects(t: TestContext, moved: string) {
  const { path } = new TempFolder(t)
    .write('redirects.json', moved)
    .write('pages/index.md', '# Docs\n\nAll.\n\n## In the app\n\n- [Hosts](hosts.md)\n  - [SSH hosts](hosts/ssh-hosts.md)\n')
    .write('pages/hosts.md', '# Hosts\n\nMachines.\n')
    .write('pages/hosts/ssh-hosts.md', '# Claude Code over SSH\n\nServers.\n');
  return new Redirects(join(path, 'redirects.json'), new Pages(join(path, 'pages')));
}

test('has one at the URL that each page had', (t) => {
  // Given
  const moved = '{ "servers.md": "hosts.md", "guides/ssh.md": "hosts/ssh-hosts.md" }';

  // When
  const urls = redirects(t, moved).all().map(({ url }) => url);

  // Then
  assert.deepEqual(urls, ['servers/', 'guides/ssh/']);
});

test('sends whoever opens the old URL to the new one, at the same section', (t) => {
  // Given
  const [redirect] = redirects(t, '{ "guides/ssh.md": "hosts/ssh-hosts.md" }').all();

  // When
  const html = redirect.html();

  // Then
  assert.match(html, /<script>location\.replace\('\.\.\/\.\.\/hosts\/ssh-hosts\/' \+ location\.hash\);<\/script>/);
});

test('says where the page is to who has no script, and to search engines', (t) => {
  // Given
  const [redirect] = redirects(t, '{ "guides/ssh.md": "hosts/ssh-hosts.md" }').all();

  // When
  const html = redirect.html();

  // Then
  const urls = [...html.matchAll(/(?:href=|url=)"?([^"]+)"/g)].map(([, url]) => url);
  assert.deepEqual(urls, ['https://floqix.com/docs/hosts/ssh-hosts/', '../../hosts/ssh-hosts/', '../../hosts/ssh-hosts/']);
});

test("fails on one to a page that isn't there", (t) => {
  // Given
  const moved = '{ "servers.md": "machines.md" }';

  // When
  const read = () => redirects(t, moved).all();

  // Then
  assert.throws(read, /redirects\.json says that servers\.md has moved to machines\.md, which isn't there/);
});

test("fails on one from a page that's still there", (t) => {
  // Given
  const moved = '{ "hosts.md": "hosts/ssh-hosts.md" }';

  // When
  const read = () => redirects(t, moved).all();

  // Then
  assert.throws(read, /redirects\.json says that hosts\.md has moved, but it's still there/);
});
