// Tests for which file or folder a link in one of Claude's replies points to
// (FileLinks.linkedFile and FileLinks.linkedPaths in fileLinks.main.ts), which of them
// are shown in their folder rather than opened (FileLinks.showsInFolder), and the links
// claude is asked to write (FileLinks.PROMPT). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { pathToFileURL } from 'node:url';
import { FileLinks } from './fileLinks.main.ts';

// A folder standing in for a project's, removed once the test is over, holding
// sub/notes.txt and "Open Source/shot 1.png". Its path is as fs.realpath gives it, as
// FileLinks.linkedFile gives a file's.
async function project(t: TestContext) {
  const made = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'floqix-test-'));
  t.after(() => fs.promises.rm(made, { recursive: true, force: true }));
  const folder = await fs.promises.realpath(made);
  await fs.promises.mkdir(path.join(folder, 'sub'));
  await fs.promises.writeFile(path.join(folder, 'sub', 'notes.txt'), 'notes');
  await fs.promises.mkdir(path.join(folder, 'Open Source'));
  await fs.promises.writeFile(path.join(folder, 'Open Source', 'shot 1.png'), 'png');
  return folder;
}

// path as Words writes it in a link: \ as %5C and a space as %20.
function asWordsWritesIt(file: string) {
  return file.replaceAll('\\', '%5C').replaceAll(' ', '%20');
}

// The file or folder each of links points to, from folder, in the same order.
function linkedFiles(links: string[], folder: string) {
  return Promise.all(links.map((link) => FileLinks.linkedFile(link, folder)));
}

// A file, or a folder, in a project, by its name.
function fileNamed(name: string) {
  return { path: path.join('project', name), isFolder: false };
}
function folderNamed(name: string) {
  return { path: path.join('project', name), isFolder: true };
}

// Each example's target in prompt, without the <> around one that has a space.
function targetsIn(prompt: string) {
  return [...prompt.matchAll(/\]\(<?([^)>]+)>?\)/gu)].map(([, target]) => target);
}

test('a link names a file or folder from the folder Claude works in', async (t) => {
  // Given
  const folder = await project(t);
  const links = ['sub/notes.txt', './sub/notes.txt', 'sub', 'sub/', './', 'Open%20Source/shot%201.png'];

  // When
  const named = await linkedFiles(links, folder);

  // Then
  const notes = { path: path.join(folder, 'sub', 'notes.txt'), isFolder: false };
  const sub = { path: path.join(folder, 'sub'), isFolder: true };
  const expected = [notes, notes, sub, sub, { path: folder, isFolder: true }, { path: path.join(folder, 'Open Source', 'shot 1.png'), isFolder: false }];
  assert.deepEqual(named, expected);
});

test('a link names a file by its absolute path, a file: URL or a path from the home folder', async (t) => {
  // Given
  const folder = await project(t);
  const elsewhere = os.tmpdir();
  const shot = path.join(folder, 'Open Source', 'shot 1.png');
  const home = await fs.promises.realpath(os.homedir());
  // As Words writes it, and behind the ./ that ReplyMarkdown.tsx puts before a link Words
  // would drop, such as one to C:\.
  const links = [asWordsWritesIt(shot), `./${asWordsWritesIt(shot)}`, pathToFileURL(shot).href, `./${pathToFileURL(shot).href}`, '~'];

  // When
  const named = await linkedFiles(links, elsewhere);

  // Then
  const expected = { path: shot, isFolder: false };
  assert.deepEqual(named, [expected, expected, expected, expected, { path: home, isFolder: true }]);
});

test("a link's query, fragment and line aren't part of the file's path", async (t) => {
  // Given
  const folder = await project(t);
  const links = ['sub/notes.txt#L12', 'sub/notes.txt#L12-L20', 'sub/notes.txt?plain=1', 'sub/notes.txt:12', 'sub/notes.txt:12:5', 'sub/notes.txt:12-20', './sub/notes.txt:12'];

  // When
  const named = await linkedFiles(links, folder);

  // Then
  const expected = { path: path.join(folder, 'sub', 'notes.txt'), isFolder: false };
  assert.deepEqual(
    named,
    links.map(() => expected),
  );
});

test('a link with a line after its path names the path with the line and the path without it', async (t) => {
  // Given
  const folder = await project(t);

  // When
  const paths = FileLinks.linkedPaths('notes.txt:12', folder);

  // Then
  // The path with its line comes first, in case a file has that name.
  assert.deepEqual(paths, [path.join(folder, 'notes.txt:12'), path.join(folder, 'notes.txt')]);
});

test("a link names nothing when there's nothing there, or nothing but a place in the reply", async (t) => {
  // Given
  const folder = await project(t);
  const links = ['sub/missing.txt', 'missing:12', '', '#top', '?plain=1', 'file://%'];

  // When
  const named = await linkedFiles(links, folder);

  // Then
  assert.deepEqual(
    named,
    links.map(() => undefined),
  );
});

test('a link to nothing but a place in the reply names no path', async (t) => {
  // Given
  const folder = await project(t);

  // When
  const paths = FileLinks.linkedPaths('#top', folder);

  // Then
  assert.deepEqual(paths, []);
});

test("a link through a symbolic link names the file it leads to", async (t) => {
  // Given
  const folder = await project(t);
  // A junction on Windows, which needs no special rights there, and a symbolic link to a
  // folder elsewhere.
  await fs.promises.symlink(path.join(folder, 'sub'), path.join(folder, 'linked'), 'junction');

  // When
  const named = await FileLinks.linkedFile('linked/notes.txt', folder);

  // Then
  assert.deepEqual(named, { path: path.join(folder, 'sub', 'notes.txt'), isFolder: false });
});

test('a link never names a path on a network share', () => {
  // Given
  const folder = os.tmpdir();
  const links = ['file://server/share/notes.txt', '%5C%5Cserver%5Cshare%5Cnotes.txt', '%2F%2Fserver/share/notes.txt', './file:////server/share/notes.txt'];

  // When
  // Each path a link names, with the link.
  const named = links.flatMap((link) => FileLinks.linkedPaths(link, folder).map((each) => [link, each]));

  // Then
  assert.deepEqual(
    named.filter(([, each]) => /^[\\/]{2}/u.test(each)),
    [],
  );
});

test('a file that opening runs nothing from, and a folder, are opened rather than shown in their folder', () => {
  // Given
  const linked = [...['notes.txt', 'shot 1.png', 'README.md', 'main.ts', 'page.html', 'report.pdf'].map(fileNamed), folderNamed('src')];

  // When
  const shown = linked.map(FileLinks.showsInFolder);

  // Then
  assert.deepEqual(
    shown,
    linked.map(() => false),
  );
});

test('programs, scripts and installers are shown in their folder, as is a file with no extension', () => {
  // Given
  const names = ['setup.exe', 'SETUP.EXE', 'run.bat', 'build.js', 'deploy.sh', 'start.command', 'shortcut.lnk', 'install.msi', 'Makefile', '.env'];
  const linked = [...names.map(fileNamed), folderNamed('Tool.app')];

  // When
  const shown = linked.map(FileLinks.showsInFolder);

  // Then
  assert.deepEqual(
    shown,
    linked.map(() => true),
  );
});

test('a name that Windows reads as a program is shown in its folder', () => {
  // Given
  // Windows reads each of these as setup.exe.
  const linked = ['setup.exe.', 'setup.exe  ', 'setup.exe. .', 'setup.exe::$DATA'].map(fileNamed);

  // When
  const shown = linked.map(FileLinks.showsInFolder);

  // Then
  assert.deepEqual(
    shown,
    linked.map(() => true),
  );
});

test('claude is shown six links to write', () => {
  // Given
  const prompt = FileLinks.PROMPT;

  // When
  const targets = targetsIn(prompt);

  // Then
  assert.equal(targets.length, 6);
});

test('each link claude is shown how to write names the path a click opens', () => {
  // Given
  const folder = os.tmpdir();
  const targets = targetsIn(FileLinks.PROMPT);

  // When
  // Words writes a space as %20, and the #L42 of a line isn't part of the path.
  const opened = targets.map((target) => FileLinks.linkedPaths(target.replaceAll(' ', '%20'), folder)[0]);

  // Then
  assert.deepEqual(
    opened,
    targets.map((target) => path.resolve(folder, target.split('#', 1)[0])),
  );
});
