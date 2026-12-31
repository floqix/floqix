import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import type { CopiedFile } from '../protocol/interfaces/CopiedFile.ts';
import type { FolderCopy } from '../protocol/interfaces/FolderCopy.ts';
import type { FoundCopies } from '../protocol/interfaces/FoundCopies.ts';
import type { McpServerCopy } from '../protocol/interfaces/McpServerCopy.ts';
import { Testing } from '../testing.ts';
import { FloqixFolder } from './floqixFolder.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;
const WINDOWS = process.platform === 'win32';

// A file of a copy, at its path (at), with text in it.
function file(at: string, text = '', executable = false): CopiedFile {
  return { path: at, data: Buffer.from(text).toString('base64'), executable };
}

// Writes copies of skills in the .floqix folder of the project in folder.
function writeSkills(folder: string, ...skills: FolderCopy[]) {
  return new FloqixFolder(folder).write({ skills, plugins: [], mcpServers: [] });
}

function writeMcpServers(folder: string, ...mcpServers: McpServerCopy[]) {
  return new FloqixFolder(folder).write({ skills: [], plugins: [], mcpServers });
}

// What the file at its path in the .floqix folder of the project in folder holds.
function read(folder: string, ...at: string[]) {
  return fs.readFileSync(path.join(folder, '.floqix', ...at), 'utf8');
}

// Whether each copy found was as it was written, or had been changed since, by its ID.
function edited({ copies = [] }: FoundCopies) {
  return Object.fromEntries(copies.map((copy) => [copy.id, copy.edited]));
}

// Links the path at to the folder target: with a junction on Windows, which needs no
// administrator, and a symbolic link elsewhere.
function link(at: string, target: string) {
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.symlinkSync(target, at, 'junction');
}

test('a project gets a folder that says not to modify it', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await new FloqixFolder(project).prepare();

  // Then
  assert.match(read(project, 'CLAUDE.md'), /^# DO NOT modify this directory\n\nFloqix updates it automatically, and any changes made here will be overwritten\.\n/);
});

test('a folder just made has no copies', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const contents = await new FloqixFolder(project).prepare();

  // Then
  assert.deepEqual(contents, { skills: [], plugins: [], mcpServers: [] });
});

test('several apps can have one folder made at the same time', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const made = await Promise.allSettled(Array.from({ length: 20 }, () => new FloqixFolder(project).prepare()));

  // Then
  const empty = { status: 'fulfilled', value: { skills: [], plugins: [], mcpServers: [] } };
  assert.deepEqual(made, made.map(() => empty));
});

test('copies written at the same time are all there, by whichever path the project is reached', async () => {
  // Given
  const project = Testing.tempFolder();
  const alsoProject = path.join(Testing.tempFolder(), 'linked');
  link(alsoProject, project);

  // When
  await Promise.all([
    writeMcpServers(project, { name: 'notes', config: { command: 'notes' } }),
    writeMcpServers(alsoProject, { name: 'wiki', config: { command: 'wiki' } }),
    writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] }),
    writeSkills(alsoProject, { name: 'deploy', files: [file('SKILL.md')] }),
  ]);

  // Then
  const contents = await new FloqixFolder(project).prepare();
  assert.deepEqual(contents, { skills: ['deploy'], plugins: [], mcpServers: ['notes', 'wiki'] });
});

test('the copies in a folder are listed by name', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = new FloqixFolder(project);
  await folder.write({
    skills: [{ name: 'write-tests', files: [file('SKILL.md')] }, { name: 'deploy', files: [file('SKILL.md')] }],
    plugins: [{ name: 'code-review@acme-tools', files: [file('.claude-plugin/plugin.json', '{}')] }],
    mcpServers: [{ name: 'github', config: { type: 'http', url: 'https://example.com/mcp' } }],
  });

  // When
  const contents = await folder.prepare();

  // Then
  assert.deepEqual(contents, { skills: ['deploy', 'write-tests'], plugins: ['code-review@acme-tools'], mcpServers: ['github'] });
});

test('a note that was changed is put back', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = new FloqixFolder(project);
  await folder.prepare();
  const note = read(project, 'CLAUDE.md');
  fs.writeFileSync(path.join(project, '.floqix', 'CLAUDE.md'), 'Change what you like.');

  // When
  await folder.prepare();

  // Then
  assert.equal(read(project, 'CLAUDE.md'), note);
});

test('git status shows nothing of the folder', { skip: !HAS_GIT }, async () => {
  // Given
  const project = Testing.tempFolder();
  execFileSync('git', ['init', '--quiet'], { cwd: project });

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  assert.equal(execFileSync('git', ['status', '--short', '--untracked-files=all'], { cwd: project, encoding: 'utf8' }), '');
});

test('a copy has the files of its folder, and of the folders in it', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', '# Deploy'), file('scripts/lib/run.py', 'print()')] });

  // Then
  assert.deepEqual([read(project, 'skills', 'deploy', 'SKILL.md'), read(project, 'skills', 'deploy', 'scripts', 'lib', 'run.py')], ['# Deploy', 'print()']);
});

test('a copy written again keeps none of its old files', async () => {
  // Given
  const project = Testing.tempFolder();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'Old'), file('old.md')] });

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'New')] });

  // Then
  assert.deepEqual(fs.readdirSync(path.join(project, '.floqix', 'skills', 'deploy')), ['SKILL.md']);
});

test('writing a copy leaves nothing else behind', async () => {
  // Given
  const project = Testing.tempFolder();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'Old')] });

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'New')] });

  // Then
  const left = fs.readdirSync(path.join(project, '.floqix'), { recursive: true, encoding: 'utf8' }).map((each) => each.replaceAll(path.sep, '/'));
  assert.deepEqual(left.sort(), ['.gitignore', 'CLAUDE.md', 'copies.json', 'skills', 'skills/deploy', 'skills/deploy/SKILL.md']);
});

test('each copy is found with the hash that yours has, and when it was written', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-01T09:41:00Z') });
  const project = Testing.tempFolder();
  const copies = {
    skills: [{ name: 'deploy', files: [file('SKILL.md', '# Deploy'), file('run.sh', '#!/bin/sh', true)] }],
    plugins: [{ name: 'review@acme', files: [file('agents/critic.md', '# Critic')] }],
    mcpServers: [{ name: 'github', config: { type: 'http', url: 'https://example.com/mcp' } }],
  };
  await new FloqixFolder(project).write(copies);
  const ids = ['skills/deploy', 'plugins/review@acme', 'mcpServers/github'];

  // When
  const found = await new FloqixFolder(project).copies(ids);

  // Then
  const yours = FloqixFolder.hashesOf(copies);
  assert.deepEqual(found, { copies: ids.map((id) => ({ id, hash: yours.get(id), writtenAt: '2026-12-01T09:41:00.000Z', edited: false })) });
});

test('a copy that was changed in the project counts as edited, and the others do not', async () => {
  // Given
  const project = Testing.tempFolder();
  const folder = new FloqixFolder(project);
  await folder.write({ skills: [{ name: 'deploy', files: [file('SKILL.md')] }, { name: 'review', files: [file('SKILL.md')] }], plugins: [], mcpServers: [{ name: 'notes', config: { command: 'notes' } }, { name: 'github', config: { command: 'gh' } }] });
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'deploy', 'NOTES.md'), 'Mine');
  fs.writeFileSync(path.join(project, '.floqix', '.mcp.json'), JSON.stringify({ mcpServers: { notes: { command: 'my-notes' }, github: { command: 'gh' } } }));

  // When
  const found = await folder.copies(['skills/deploy', 'skills/review', 'mcpServers/notes', 'mcpServers/github']);

  // Then
  assert.deepEqual(edited(found), { 'skills/deploy': true, 'skills/review': false, 'mcpServers/notes': true, 'mcpServers/github': false });
});

test('a copy written again no longer counts as edited', async () => {
  // Given
  const project = Testing.tempFolder();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'deploy', 'SKILL.md'), 'Mine');
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'New')] });

  // When
  const found = await new FloqixFolder(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(edited(found), { 'skills/deploy': false });
});

test('a copy with a link in it to somewhere else has no hash, and counts as edited', async () => {
  // Given
  const project = Testing.tempFolder();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });
  link(path.join(project, '.floqix', 'skills', 'deploy', 'keys'), Testing.tempFolder());

  // When
  const { copies } = await new FloqixFolder(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(copies?.map(({ hash, edited }) => ({ hash, edited })), [{ hash: undefined, edited: true }]);
});

test('a copy with no record of when it was written says only what it is now', async () => {
  // Given
  const project = Testing.tempFolder();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });
  fs.rmSync(path.join(project, '.floqix', 'copies.json'));

  // When
  const { copies } = await new FloqixFolder(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(copies?.map((copy) => Object.keys(copy)), [['id', 'hash']]);
});

test('only the copies asked for are found', async () => {
  // Given
  const project = Testing.tempFolder();
  const files = [file('SKILL.md')];
  const mcpServers = [{ name: 'notes', config: {} }, { name: 'github', config: {} }];
  await new FloqixFolder(project).write({ skills: [{ name: 'deploy', files }, { name: 'review', files }], plugins: [{ name: 'review', files }], mcpServers });

  // When
  const { copies } = await new FloqixFolder(project).copies(['skills/review', 'mcpServers/notes', 'plugins/gone']);

  // Then
  assert.deepEqual(copies?.map(({ id }) => id), ['skills/review', 'mcpServers/notes']);
});

test('looking at the copies of a project without the folder makes nothing', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const found = await new FloqixFolder(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual({ found, made: fs.readdirSync(project) }, { found: { copies: [] }, made: [] });
});

test("a project whose own folder isn't there says so, rather than that it has no copies", async () => {
  // Given
  const project = path.join(Testing.tempFolder(), 'gone');

  // When
  const found = await new FloqixFolder(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(found, { unavailable: 'no-folder' });
});

test('the copies of a project whose .floqix is a link are refused', async () => {
  // Given
  const project = Testing.tempFolder();
  link(path.join(project, '.floqix'), Testing.tempFolder());

  // When
  const finding = new FloqixFolder(project).copies(['skills/deploy']);

  // Then
  await assert.rejects(finding, /\.floqix is a link, so Floqix writes nothing there\./);
});

test('only the user can read what was written when', { skip: WINDOWS && 'Windows has no such modes' }, async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  assert.equal(fs.statSync(path.join(project, '.floqix', 'copies.json')).mode & 0o777, 0o600);
});

test('a folder Floqix may not write to is said in plain words', { skip: (WINDOWS || process.getuid?.() === 0) && 'every folder can be written to here' }, async (t) => {
  // Given
  const project = Testing.tempFolder();
  fs.chmodSync(project, 0o555);
  t.after(() => fs.chmodSync(project, 0o755));

  // When
  const writing = writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  await assert.rejects(writing, { message: "Floqix can't write to the project's folder." });
});

test('a script stays executable', { skip: WINDOWS && "Windows doesn't say which files are programs" }, async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md'), file('run.sh', '#!/bin/sh', true)] });

  // Then
  const modes = ['SKILL.md', 'run.sh'].map((each) => fs.statSync(path.join(project, '.floqix', 'skills', 'deploy', each)).mode & 0o100);
  assert.deepEqual(modes, [0, 0o100]);
});

test('MCP servers are written beside those there, each in place of the one by its name', async () => {
  // Given
  const project = Testing.tempFolder();
  await writeMcpServers(project, { name: 'github', config: { type: 'http', url: 'https://old.example.com' } }, { name: 'notes', config: { command: 'notes' } });

  // When
  await writeMcpServers(project, { name: 'github', config: { type: 'http', url: 'https://new.example.com', headers: { Authorization: 'Bearer t0ken' } } });

  // Then
  const expected = { mcpServers: { github: { type: 'http', url: 'https://new.example.com', headers: { Authorization: 'Bearer t0ken' } }, notes: { command: 'notes' } } };
  assert.deepEqual(JSON.parse(read(project, '.mcp.json')), expected);
});

test("a file of MCP servers that doesn't read as one is written anew", async () => {
  // Given
  const project = Testing.tempFolder();
  await new FloqixFolder(project).prepare();
  fs.writeFileSync(path.join(project, '.floqix', '.mcp.json'), '{ "mcpServers": ');

  // When
  await writeMcpServers(project, { name: 'notes', config: { command: 'notes' } });

  // Then
  assert.deepEqual(JSON.parse(read(project, '.mcp.json')), { mcpServers: { notes: { command: 'notes' } } });
});

test('only the user can read the MCP servers, which can hold a token', { skip: WINDOWS && 'Windows has no such modes' }, async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await writeMcpServers(project, { name: 'notes', config: { command: 'notes' } });

  // Then
  assert.equal(fs.statSync(path.join(project, '.floqix', '.mcp.json')).mode & 0o777, 0o600);
});

test('a copy whose name leads elsewhere, or is hidden, is refused', async () => {
  // Given
  const names = ['..', '', 'a/b', 'a\\b', '.hidden'];

  // When
  const written = await Promise.allSettled(names.map((name) => writeSkills(Testing.tempFolder(), { name, files: [] })));

  // Then
  const refused = written.map((each) => each.status === 'rejected' && /can't be called/.test(String(each.reason)));
  assert.deepEqual(refused, names.map(() => true));
});

test("a file outside the copy's folder is refused", async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const writing = writeSkills(project, { name: 'deploy', files: [file('SKILL.md'), file('../../escaped')] });

  // Then
  await assert.rejects(writing, /can't have a file at "\.\.\/\.\.\/escaped"/);
});

test('a folder that is a link is refused, and nothing is written where it leads', async () => {
  // Given
  const project = Testing.tempFolder();
  const elsewhere = Testing.tempFolder();
  link(path.join(project, '.floqix'), elsewhere);

  // When
  const said = await new FloqixFolder(project).prepare().catch(String);

  // Then
  assert.deepEqual({ refused: /is a link/.test(String(said)), written: fs.readdirSync(elsewhere) }, { refused: true, written: [] });
});

test('a folder whose skills are a link is refused, and nothing is written where it leads', async () => {
  // Given
  const project = Testing.tempFolder();
  const elsewhere = Testing.tempFolder();
  link(path.join(project, '.floqix', 'skills'), elsewhere);

  // When
  const said = await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] }).catch(String);

  // Then
  assert.deepEqual({ refused: /is a link/.test(String(said)), written: fs.readdirSync(elsewhere) }, { refused: true, written: [] });
});

test("a link in a copy's place is replaced, and what it leads to stays", async () => {
  // Given
  const project = Testing.tempFolder();
  const elsewhere = Testing.tempFolder();
  fs.writeFileSync(path.join(elsewhere, 'mine.md'), 'Mine');
  link(path.join(project, '.floqix', 'skills', 'deploy'), elsewhere);

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  const now = { copy: fs.readdirSync(path.join(project, '.floqix', 'skills', 'deploy')), elsewhere: fs.readdirSync(elsewhere) };
  assert.deepEqual(now, { copy: ['SKILL.md'], elsewhere: ['mine.md'] });
});

test("a note that's a link is replaced, and the file it leads to stays as it was", { skip: WINDOWS && 'links to files need rights on Windows' }, async () => {
  // Given
  const project = Testing.tempFolder();
  const mine = path.join(Testing.tempFolder(), 'CLAUDE.md');
  fs.writeFileSync(mine, 'Mine');
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.symlinkSync(mine, path.join(project, '.floqix', 'CLAUDE.md'));

  // When
  await new FloqixFolder(project).prepare();

  // Then
  assert.deepEqual({ linked: fs.lstatSync(path.join(project, '.floqix', 'CLAUDE.md')).isSymbolicLink(), mine: fs.readFileSync(mine, 'utf8') }, { linked: false, mine: 'Mine' });
});

test('what else is in the folder stays, as the app’s own server does on an SSH host', async () => {
  // Given
  const home = Testing.tempFolder();
  fs.mkdirSync(path.join(home, '.floqix', 'server'), { recursive: true });
  fs.writeFileSync(path.join(home, '.floqix', 'server', 'main.ts'), 'run();');

  // When
  await writeSkills(home, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  assert.equal(read(home, 'server', 'main.ts'), 'run();');
});

test("a project's folder that isn't there is refused, not made", async () => {
  // Given
  const project = path.join(Testing.tempFolder(), 'gone');

  // When
  const said = await new FloqixFolder(project).prepare().catch(String);

  // Then
  assert.deepEqual({ refused: /There's no folder at/.test(String(said)), there: fs.existsSync(project) }, { refused: true, there: false });
});
