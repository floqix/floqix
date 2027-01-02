import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { TempFolder } from '../../test-helpers/tempFolder.ts';
import { Icons } from '../icons/icons.ts';
import { Pages } from '../pages/pages.ts';
import { Repository } from '../repository/repository.ts';
import { PageRenderer } from './pageRenderer.ts';

const ICON = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
// The start of a WebP file of 1408 by 836 pixels, and of one of 780 by 1000.
const WIDE = Buffer.from('RIFF\0\0\0\0WEBPVP8X\0\0\0\0\x10\0\0\0\x7f\x05\0\x43\x03\0', 'latin1');
const NARROW = Buffer.from('RIFF\0\0\0\0WEBPVP8X\0\0\0\0\x10\0\0\0\x0b\x03\0\xe7\x03\0', 'latin1');

// The HTML of a page with this body, whose pictures tasks.webp and window.webp are 1408 by 836 pixels,
// the second with another for narrow screens.
function html(t: TestContext, body: string) {
  const folder = new TempFolder(t)
    .write('pages/index.md', '# Docs\n\nAll.\n\n## Pages\n\n- [Tasks](tasks.md)\n')
    .write('pages/tasks.md', `# Tasks\n\nWork.\n\n${body}\n`)
    .write('images/tasks.webp', WIDE)
    .write('images/window.webp', WIDE)
    .write('images/window-narrow.webp', NARROW);
  for (const name of ['check', 'dots-vertical', 'info', 'warning', 'task-statuses/done']) folder.write(`icons/${name}.svg`, ICON);
  const pages = new Pages(join(folder.path, 'pages'));
  const icons = new Icons(join(folder.path, 'icons'), folder.path);
  return new PageRenderer(pages.find('tasks.md') ?? pages.home, pages, new Repository(folder.path), icons, folder.path).render();
}

function icon(name: string, label?: string) {
  return `<svg class="icon icon-${name}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></svg>`;
}

test('makes steps of a numbered list whose items start with a heading', (t) => {
  // Given
  const body = '1. ### Click New task\n\n   It opens a page.\n\n2. ### Name it';

  // When
  const written = html(t, body);

  // Then
  const steps = '<li><h3 id="click-new-task"><a href="#click-new-task">Click New task</a></h3>\n<p>It opens a page.</p>\n</li><li><h3 id="name-it"><a href="#name-it">Name it</a></h3>\n</li>';
  assert.equal(written, `<ol class="steps" role="list">${steps}</ol>\n`);
});

test('makes a list with checkboxes what someone needs', (t) => {
  // Given
  const body = '- [x] **Linux server.** With systemd.\n- [x] **Open port.** 2222.';

  // When
  const written = html(t, body);

  // Then
  const needs = ['<strong>Linux server.</strong> With systemd.', '<strong>Open port.</strong> 2222.'].map((need) => `<li>${icon('check')}<span>${need}</span></li>`);
  assert.equal(written, `<ul class="needs" role="list">${needs.join('')}</ul>\n`);
});

test('makes a table of names, with their icons, a list of what each means', (t) => {
  // Given
  const body = '| Status | What it means |\n| --- | --- |\n| ![](../icons/task-statuses/done.svg) **Done** | Nothing is left. |';

  // When
  const written = html(t, body);

  // Then
  assert.equal(written, `<dl class="names with-icons"><div><dt>${icon('done')} <strong>Done</strong></dt><dd>Nothing is left.</dd></div></dl>\n`);
});

test('draws an icon that is part of a name or a sentence where it is', (t) => {
  // Given
  const body = '| Part | What it does |\n| --- | --- |\n| **![Actions](../icons/dots-vertical.svg) menu** | Deletes the task. |\n\nOpen its ![actions](../icons/dots-vertical.svg) menu.';

  // When
  const written = html(t, body);

  // Then
  const names = `<dl class="names"><div><dt><strong>${icon('dots-vertical', 'Actions')} menu</strong></dt><dd>Deletes the task.</dd></div></dl>\n`;
  assert.equal(written, `${names}<p>Open its ${icon('dots-vertical', 'actions')} menu.</p>\n`);
});

test('keeps any other table, with the column each cell is in for narrow screens', (t) => {
  // Given
  const body = '| Setting | Choices | Default |\n| --- | --- | --- |\n| **Priority** | Urgent, Low | No priority |';

  // When
  const written = html(t, body);

  // Then
  const head = '<thead><tr><th scope="col">Setting</th><th scope="col">Choices</th><th scope="col">Default</th></tr></thead>';
  const row = '<tr><th scope="row"><strong>Priority</strong></th><td data-column="Choices">Urgent, Low</td><td data-column="Default">No priority</td></tr>';
  assert.equal(written, `<table>${head}<tbody>${row}</tbody></table>\n`);
});

test("makes small print of where a setting is, which its name's cell ends with in italics", (t) => {
  // Given
  const body = '| Setting | Choices | Default |\n| --- | --- | --- |\n| **Show**<br>Which *statuses* show.<br>*Above the list* | On, off | On |';

  // When
  const written = html(t, body);

  // Then
  assert.match(written, /<th scope="row"><strong>Show<\/strong><br>Which <em>statuses<\/em> show\.<br><small>Above the list<\/small><\/th>/);
});

test('says where commands run, and leaves their quotes as they are', (t) => {
  // Given
  const body = '```sh On the container\'s machine\nsudo sh -c "echo \'hi\'" > log\n```';

  // When
  const written = html(t, body);

  // Then
  const head = '<div class="code-head"><span>On the container’s machine</span><button class="copy" type="button">Copy</button></div>';
  assert.equal(written, `<div class="code">${head}<pre><code>sudo sh <span>-c</span> &quot;echo 'hi'&quot; &gt; log</code></pre></div>\n`);
});

test("has no Copy over commands with something to fill in, as they wouldn't run as they are", (t) => {
  // Given
  const body = '```sh\necho <pairing code> | sudo sh\n```\n\n```sh\nsort < names > sorted\n```';

  // When
  const written = html(t, body);

  // Then
  const copies = written.split('<div class="code">').slice(1).map((block) => block.includes('class="copy"'));
  assert.deepEqual(copies, [false, true]);
});

test('keeps each word of a command in a sentence on one line, as it would break at its hyphens', (t) => {
  // Given
  const body = 'Run `gh auth login --web`, then `loginctl disable-linger`.';

  // When
  const written = html(t, body);

  // Then
  assert.equal(written, '<p>Run <code>gh auth login <span>--web</span></code>, then <code>loginctl <span>disable-linger</span></code>.</p>\n');
});

test('keeps each word of the commands in a block on one line too', (t) => {
  // Given
  const body = '```sh\ndocker volume rm floqix-home floqix-claude\n```';

  // When
  const written = html(t, body);

  // Then
  assert.match(written, /<pre><code>docker volume rm <span>floqix-home<\/span> <span>floqix-claude<\/span><\/code><\/pre>/);
});

test('makes a quote that starts with its kind a note or a warning', (t) => {
  // Given
  const body = '> [!NOTE]\n> Tasks are kept on your laptop.\n\n> [!WARNING]\n> Deleting a fork deletes its worktree.';

  // When
  const written = html(t, body);

  // Then
  const note = `<div class="note" role="note">${icon('info', 'Note')}<div><p>Tasks are kept on your laptop.</p>\n</div></div>\n`;
  const warning = `<div class="note warning" role="note">${icon('warning', 'Warning')}<div><p>Deleting a fork deletes its worktree.</p>\n</div></div>\n`;
  assert.equal(written, note + warning);
});

test('fails on a quote of no kind', (t) => {
  // Given
  const body = '> Tasks are kept on your laptop.';

  // When
  const write = () => html(t, body);

  // Then
  assert.throws(write, /tasks\.md has a quote that starts with neither \[!NOTE\] nor \[!WARNING\]/);
});

test('gives a picture half its pixels as its size, and its title as a caption', (t) => {
  // Given
  const body = '![The list of tasks.](../images/tasks.webp "Your tasks.")';

  // When
  const written = html(t, body);

  // Then
  const image = '<img src="../images/tasks.webp" alt="The list of tasks." width="704" height="418">';
  assert.equal(written, `<figure><picture>${image}</picture><figcaption>Your tasks.</figcaption></figure>\n`);
});

test('gives narrow screens the picture that is there for them', (t) => {
  // Given
  const body = '![The window.](../images/window.webp)';

  // When
  const written = html(t, body);

  // Then
  const source = '<source media="(max-width: 37.5rem)" srcset="../images/window-narrow.webp" width="390" height="500">';
  assert.equal(written, `<figure><picture>${source}<img src="../images/window.webp" alt="The window." width="704" height="418"></picture></figure>\n`);
});

test('loads every picture but the first once someone scrolls near it', (t) => {
  // Given
  const body = '![The list.](../images/tasks.webp)\n\n![The window.](../images/window.webp)';

  // When
  const written = html(t, body);

  // Then
  const lazy = [...written.matchAll(/<img [^>]*>/g)].map(([image]) => image.includes('loading="lazy"'));
  assert.deepEqual(lazy, [false, true]);
});

test("fails on a picture that doesn't say what it shows", (t) => {
  // Given
  const body = '![](../images/tasks.webp)';

  // When
  const write = () => html(t, body);

  // Then
  assert.throws(write, /tasks\.md doesn't say what its picture images\/tasks\.webp shows/);
});

test("fails on a picture that isn't there", (t) => {
  // Given
  const body = '![The hosts.](../images/hosts.webp)';

  // When
  const write = () => html(t, body);

  // Then
  assert.throws(write, /There's no images\/hosts\.webp/);
});
