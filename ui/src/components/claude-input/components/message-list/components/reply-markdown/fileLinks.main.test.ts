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
  const made = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'agentic-ide-test-'));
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

test('a link names a file or folder from the folder Claude works in', async (t) => {
  const folder = await project(t);
  const notes = path.join(folder, 'sub', 'notes.txt');
  assert.deepEqual(await FileLinks.linkedFile('sub/notes.txt', folder), { path: notes, isFolder: false });
  assert.deepEqual(await FileLinks.linkedFile('./sub/notes.txt', folder), { path: notes, isFolder: false });
  assert.deepEqual(await FileLinks.linkedFile('sub', folder), { path: path.join(folder, 'sub'), isFolder: true });
  assert.deepEqual(await FileLinks.linkedFile('sub/', folder), { path: path.join(folder, 'sub'), isFolder: true });
  assert.deepEqual(await FileLinks.linkedFile('./', folder), { path: folder, isFolder: true });
  assert.deepEqual(await FileLinks.linkedFile('Open%20Source/shot%201.png', folder), {
    path: path.join(folder, 'Open Source', 'shot 1.png'),
    isFolder: false,
  });
});

test('a link names a file by its full path, a file: URL or a path from the home folder', async (t) => {
  const folder = await project(t);
  const elsewhere = os.tmpdir();
  const shot = path.join(folder, 'Open Source', 'shot 1.png');
  const expected = { path: shot, isFolder: false };
  // As Words writes it, and behind the ./ that ReplyMarkdown.tsx puts before a link Words
  // would drop, such as one to C:\.
  assert.deepEqual(await FileLinks.linkedFile(asWordsWritesIt(shot), elsewhere), expected);
  assert.deepEqual(await FileLinks.linkedFile(`./${asWordsWritesIt(shot)}`, elsewhere), expected);
  assert.deepEqual(await FileLinks.linkedFile(pathToFileURL(shot).href, elsewhere), expected);
  assert.deepEqual(await FileLinks.linkedFile(`./${pathToFileURL(shot).href}`, elsewhere), expected);
  assert.deepEqual(await FileLinks.linkedFile('~', elsewhere), { path: await fs.promises.realpath(os.homedir()), isFolder: true });
});

test("a link's query, fragment and line aren't part of the file's path", async (t) => {
  const folder = await project(t);
  const expected = { path: path.join(folder, 'sub', 'notes.txt'), isFolder: false };
  for (const link of ['sub/notes.txt#L12', 'sub/notes.txt#L12-L20', 'sub/notes.txt?plain=1', 'sub/notes.txt:12', 'sub/notes.txt:12:5', 'sub/notes.txt:12-20', './sub/notes.txt:12']) {
    assert.deepEqual(await FileLinks.linkedFile(link, folder), expected, link);
  }
  // The path with its line comes first, in case a file has that name.
  assert.deepEqual(FileLinks.linkedPaths('notes.txt:12', folder), [path.join(folder, 'notes.txt:12'), path.join(folder, 'notes.txt')]);
});

test("a link names nothing when there's nothing there, or nothing but a place in the reply", async (t) => {
  const folder = await project(t);
  for (const link of ['sub/missing.txt', 'missing:12', '', '#top', '?plain=1', 'file://%']) {
    assert.equal(await FileLinks.linkedFile(link, folder), undefined, link);
  }
  assert.deepEqual(FileLinks.linkedPaths('#top', folder), []);
});

test("a link through a symbolic link names the file it leads to", async (t) => {
  const folder = await project(t);
  // A junction on Windows, which needs no special rights there, and a symbolic link to a
  // folder elsewhere.
  await fs.promises.symlink(path.join(folder, 'sub'), path.join(folder, 'linked'), 'junction');
  assert.deepEqual(await FileLinks.linkedFile('linked/notes.txt', folder), { path: path.join(folder, 'sub', 'notes.txt'), isFolder: false });
});

test('a link never names a path on another computer', () => {
  const folder = os.tmpdir();
  for (const link of ['file://server/share/notes.txt', '%5C%5Cserver%5Cshare%5Cnotes.txt', '%2F%2Fserver/share/notes.txt', './file:////server/share/notes.txt']) {
    for (const named of FileLinks.linkedPaths(link, folder)) assert.doesNotMatch(named, /^[\\/]{2}/u, link);
  }
});

test("programs, scripts and installers are shown in their folder, as is a file with no extension", () => {
  const file = (name: string) => ({ path: path.join('project', name), isFolder: false });
  const folder = (name: string) => ({ path: path.join('project', name), isFolder: true });
  for (const name of ['notes.txt', 'shot 1.png', 'README.md', 'main.ts', 'page.html', 'report.pdf']) {
    assert.equal(FileLinks.showsInFolder(file(name)), false, name);
  }
  assert.equal(FileLinks.showsInFolder(folder('src')), false);
  for (const name of ['setup.exe', 'SETUP.EXE', 'run.bat', 'build.js', 'deploy.sh', 'start.command', 'shortcut.lnk', 'install.msi', 'Makefile', '.env']) {
    assert.equal(FileLinks.showsInFolder(file(name)), true, name);
  }
  assert.equal(FileLinks.showsInFolder(folder('Tool.app')), true);
  // Windows reads each of these as setup.exe.
  for (const name of ['setup.exe.', 'setup.exe  ', 'setup.exe. .', 'setup.exe::$DATA']) {
    assert.equal(FileLinks.showsInFolder(file(name)), true, JSON.stringify(name));
  }
});

test('each link claude is shown how to write names the path a click opens', () => {
  const folder = os.tmpdir();
  // Each example's target, without the <> around one that has a space.
  const targets = [...FileLinks.PROMPT.matchAll(/\]\(<?([^)>]+)>?\)/gu)].map(([, target]) => target);
  assert.equal(targets.length, 6);
  for (const target of targets) {
    // Words writes a space as %20, and the #L42 of a line isn't part of the path.
    const [named] = target.split('#', 1);
    assert.equal(FileLinks.linkedPaths(target.replaceAll(' ', '%20'), folder)[0], path.resolve(folder, named), target);
  }
});
