import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { CopyHash } from '../copy-hash/copyHash.ts';
import type { CopiedFile } from '../protocol/interfaces/CopiedFile.ts';
import type { FolderCopy } from '../protocol/interfaces/FolderCopy.ts';
import type { FoundCopies } from '../protocol/interfaces/FoundCopies.ts';
import type { McpServerCopy } from '../protocol/interfaces/McpServerCopy.ts';
import { Refusal } from '../refusal/refusal.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { ThrownError } from '../test-helpers/thrownError.ts';
import { FloqixFolder } from './floqixFolder.ts';
import { SkillLinks } from './skill-links/skillLinks.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;
const WINDOWS = process.platform === 'win32';

// The environment of a claude whose user has set nothing up in Claude Code, whatever there is on the
// machine that the tests run on.
const NOTHING_SET_UP = { CLAUDE_CONFIG_DIR: path.join(TempFolder.make(), 'no-claude-code') };

// The app whose folder it is in the tests, and another app, by their IDs.
const APP = 'this-app';
const ANOTHER_APP = 'another-app';

// The project it's of there, and another in the same folder, by the IDs that the app knows them by.
const PROJECT_ID = 1;
const ANOTHER_PROJECT_ID = 2;

// The .floqix folder of the project in the folder project, for the app whose ID is app.
function folderOf(project: string, app = APP) {
  return new FloqixFolder(project, app);
}

// A file of a copy, at its path (at), with text in it.
function file(at: string, text = '', executable = false): CopiedFile {
  return { path: at, data: Buffer.from(text).toString('base64'), executable };
}

// Writes copies of skills in the .floqix folder of the project in folder.
function writeSkills(folder: string, ...skills: FolderCopy[]) {
  return folderOf(folder).write({ skills, plugins: [], mcpServers: [] });
}

function writeMcpServers(folder: string, ...mcpServers: McpServerCopy[]) {
  return folderOf(folder).write({ skills: [], plugins: [], mcpServers });
}

// What the file at its path in the .floqix folder of the project in folder holds.
function read(folder: string, ...at: string[]) {
  return fs.readFileSync(path.join(folder, '.floqix', ...at), 'utf8');
}

// Whether each copy found was as it was written, or had been changed since, by its ID.
function edited({ copies = [] }: FoundCopies) {
  return Object.fromEntries(copies.map((copy) => [copy.id, copy.edited]));
}

// The links to skills that the project in folder has there, for the app and the project of the tests.
function linksOf(folder: string) {
  return new SkillLinks(path.join(folder, '.floqix'), APP).of(PROJECT_ID);
}

// The folders of the skills that a claude started with args finds, by their names: it looks in the
// .claude/skills of each folder that it's given with --add-dir.
function skillsFound(args: string[]) {
  const given = args.filter((_, index) => args[index - 1] === '--add-dir').map((folder) => path.join(folder, '.claude', 'skills'));
  return given.filter((folder) => fs.existsSync(folder)).flatMap((folder) => fs.readdirSync(folder));
}

// The .floqix folder of a new project, with copies of the skills deploy and review, of the plugins
// lint@acme and critic@acme, and of the MCP servers notes and github, and the project's own folder.
async function filled() {
  const project = TempFolder.make();
  const folder = folderOf(project);
  const files = [file('SKILL.md')];
  const mcpServers = [{ name: 'notes', config: { command: 'notes' } }, { name: 'github', config: { command: 'gh' } }];
  await folder.write({ skills: [{ name: 'deploy', files }, { name: 'review', files }], plugins: [{ name: 'lint@acme', files }, { name: 'critic@acme', files }], mcpServers });
  return { project, folder };
}

// A new project whose .floqix folder has what Floqix has no record of writing there: the skill deploy
// and the MCP server notes.
function withUnrecorded() {
  const project = TempFolder.make();
  fs.mkdirSync(path.join(project, '.floqix', 'skills', 'deploy'), { recursive: true });
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'deploy', 'SKILL.md'), 'Theirs');
  fs.writeFileSync(path.join(project, '.floqix', '.mcp.json'), JSON.stringify({ mcpServers: { notes: { command: 'theirs' } } }));
  return project;
}

// A new project whose repository has a file at its path there (at).
function repositoryWith(at: string) {
  const project = TempFolder.make();
  fs.mkdirSync(path.dirname(path.join(project, at)), { recursive: true });
  fs.writeFileSync(path.join(project, at), '{}');
  execFileSync('git', ['init', '--quiet'], { cwd: project });
  execFileSync('git', ['add', '--force', at], { cwd: project });
  return project;
}

// Links the path at to the folder target: with a junction on Windows, which needs no
// administrator, and a symbolic link elsewhere.
function link(at: string, target: string) {
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.symlinkSync(target, at, 'junction');
}

test('a project gets a folder that says not to modify it', async () => {
  // Given
  const project = TempFolder.make();

  // When
  await folderOf(project).prepare();

  // Then
  assert.match(read(project, 'CLAUDE.md'), /^# DO NOT modify this directory\n\nFloqix updates it automatically, and any changes made here will be overwritten\.\n/);
});

test('a folder just made has no copies', async () => {
  // Given
  const project = TempFolder.make();

  // When
  const contents = await folderOf(project).prepare();

  // Then
  assert.deepEqual(contents, { skills: [], plugins: [], mcpServers: [] });
});

test('several apps can have one folder made at the same time', async () => {
  // Given
  const project = TempFolder.make();

  // When
  const made = await Promise.allSettled(Array.from({ length: 20 }, () => folderOf(project).prepare()));

  // Then
  const empty = { status: 'fulfilled', value: { skills: [], plugins: [], mcpServers: [] } };
  assert.deepEqual(made, made.map(() => empty));
});

test('copies written at the same time are all there, by whichever path the project is reached', async () => {
  // Given
  const project = TempFolder.make();
  const alsoProject = path.join(TempFolder.make(), 'linked');
  link(alsoProject, project);

  // When
  await Promise.all([
    writeMcpServers(project, { name: 'notes', config: { command: 'notes' } }),
    writeMcpServers(alsoProject, { name: 'wiki', config: { command: 'wiki' } }),
    writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] }),
    writeSkills(alsoProject, { name: 'deploy', files: [file('SKILL.md')] }),
  ]);

  // Then
  const contents = await folderOf(project).prepare();
  assert.deepEqual(contents, { skills: ['deploy'], plugins: [], mcpServers: ['notes', 'wiki'] });
});

test('the copies in a folder are listed by name', async () => {
  // Given
  const project = TempFolder.make();
  const folder = folderOf(project);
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

test('what Floqix has no record of writing there is no copy', async () => {
  // Given
  const project = withUnrecorded();

  // When
  const contents = await folderOf(project).prepare();

  // Then
  assert.deepEqual(contents, { skills: [], plugins: [], mcpServers: [] });
});

test("copies that another app wrote, as in a project from someone else's machine, count for nothing", async () => {
  // Given
  const project = TempFolder.make();
  await folderOf(project, ANOTHER_APP).write({ skills: [{ name: 'deploy', files: [file('SKILL.md')] }], plugins: [], mcpServers: [{ name: 'notes', config: { command: 'theirs' } }] });

  // When
  const contents = await folderOf(project).prepare();

  // Then
  assert.deepEqual(contents, { skills: [], plugins: [], mcpServers: [] });
});

test('a copy that two apps have is as either of them wrote it last, for both', async () => {
  // Given
  const project = TempFolder.make();
  const [theirs, yours] = ['Theirs', 'Yours'].map((text) => ({ skills: [{ name: 'deploy', files: [file('SKILL.md', text)] }], plugins: [], mcpServers: [] }));
  await folderOf(project, ANOTHER_APP).write(theirs);
  await folderOf(project).write(yours);

  // When
  const found = await Promise.all([APP, ANOTHER_APP].map((app) => folderOf(project, app).copies(['skills/deploy'])));

  // Then
  const hash = CopyHash.ofFiles(yours.skills[0].files);
  assert.deepEqual(found.map(({ copies = [] }) => copies.map((copy) => ({ hash: copy.hash, edited: copy.edited }))), [[{ hash, edited: false }], [{ hash, edited: false }]]);
});

test("an app that comes to another's folder, and writes copies of its own there, leaves that one its own", async () => {
  // Given
  const project = TempFolder.make();
  const theirs = folderOf(project, ANOTHER_APP);
  await theirs.write({ skills: [], plugins: [{ name: 'lint@acme', files: [file('hooks/lint.js')] }], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });
  await folderOf(project).prepare();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // When
  const contents = await theirs.prepare();

  // Then
  assert.deepEqual(contents, { skills: [], plugins: ['lint@acme'], mcpServers: ['notes'] });
});

test('an app that gives no ID, as version 1.11.0 does not, has all that Floqix wrote there', async () => {
  // Given
  const project = TempFolder.make();
  const before = new FloqixFolder(project);
  await before.write({ skills: [], plugins: [], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // When
  const contents = await before.prepare();

  // Then
  assert.deepEqual(contents, { skills: ['deploy'], plugins: [], mcpServers: ['notes'] });
});

test("a copy that an app without an ID wrote is no other app's, so that one deletes it as it removes its own", async () => {
  // Given
  const project = TempFolder.make();
  const deploy = { skills: [{ name: 'deploy', files: [file('SKILL.md')] }], plugins: [], mcpServers: [] };
  await new FloqixFolder(project).write(deploy);
  const listed = await folderOf(project).prepare();
  await folderOf(project).write(deploy);

  // When
  await folderOf(project).remove(['skills/deploy']);

  // Then
  const left = { listed: listed.skills, skills: fs.readdirSync(path.join(project, '.floqix', 'skills')), records: JSON.parse(read(project, 'copies.json')) };
  assert.deepEqual(left, { listed: [], skills: [], records: {} });
});

test("a copy that an app without an ID writes anew stays the other app's", async () => {
  // Given
  const project = TempFolder.make();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'Theirs')] });

  // When
  await new FloqixFolder(project).write({ skills: [{ name: 'deploy', files: [file('SKILL.md', 'Anew')] }], plugins: [], mcpServers: [] });

  // Then
  assert.deepEqual(edited(await folderOf(project).copies(['skills/deploy'])), { 'skills/deploy': false });
});

test("a record that doesn't read as one, or doesn't say which apps have the copy, counts for no app", async () => {
  // Given
  const written = { hash: 'abc', writtenAt: '2026-12-01T09:41:00.000Z' };
  const records = ['{ "skills/deploy": ', '[]', 'null', ...[written, { ...written, apps: APP }, { ...written, apps: [] }].map((record) => JSON.stringify({ 'skills/deploy': record }))];
  const projects = records.map((text) => {
    const project = withUnrecorded();
    fs.writeFileSync(path.join(project, '.floqix', 'copies.json'), text);
    return project;
  });

  // When
  const listed = await Promise.all(projects.map((project) => folderOf(project).prepare()));

  // Then
  assert.deepEqual(listed.map(({ skills }) => skills), records.map(() => []));
});

test('a note that was changed is put back', async () => {
  // Given
  const project = TempFolder.make();
  const folder = folderOf(project);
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
  const project = TempFolder.make();
  execFileSync('git', ['init', '--quiet'], { cwd: project });

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  assert.equal(execFileSync('git', ['status', '--short', '--untracked-files=all'], { cwd: project, encoding: 'utf8' }), '');
});

test('a copy has the files of its folder, and of the folders in it', async () => {
  // Given
  const project = TempFolder.make();

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', '# Deploy'), file('scripts/lib/run.py', 'print()')] });

  // Then
  assert.deepEqual([read(project, 'skills', 'deploy', 'SKILL.md'), read(project, 'skills', 'deploy', 'scripts', 'lib', 'run.py')], ['# Deploy', 'print()']);
});

test('a copy written again keeps none of its old files', async () => {
  // Given
  const project = TempFolder.make();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'Old'), file('old.md')] });

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'New')] });

  // Then
  assert.deepEqual(fs.readdirSync(path.join(project, '.floqix', 'skills', 'deploy')), ['SKILL.md']);
});

test('writing a copy leaves nothing else behind', async () => {
  // Given
  const project = TempFolder.make();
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
  const project = TempFolder.make();
  const copies = {
    skills: [{ name: 'deploy', files: [file('SKILL.md', '# Deploy'), file('run.sh', '#!/bin/sh', true)] }],
    plugins: [{ name: 'review@acme', files: [file('agents/critic.md', '# Critic')] }],
    mcpServers: [{ name: 'github', config: { type: 'http', url: 'https://example.com/mcp' } }],
  };
  await folderOf(project).write(copies);
  const ids = ['skills/deploy', 'plugins/review@acme', 'mcpServers/github'];

  // When
  const found = await folderOf(project).copies(ids);

  // Then
  const yours = [CopyHash.ofFiles(copies.skills[0].files), CopyHash.ofFiles(copies.plugins[0].files), CopyHash.ofConfig(copies.mcpServers[0].config)];
  assert.deepEqual(found, { copies: ids.map((id, index) => ({ id, hash: yours[index], writtenAt: '2026-12-01T09:41:00.000Z', edited: false })) });
});

test('a copy that was changed in the project counts as edited, and the others do not', async () => {
  // Given
  const project = TempFolder.make();
  const folder = folderOf(project);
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
  const project = TempFolder.make();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'deploy', 'SKILL.md'), 'Mine');
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md', 'New')] });

  // When
  const found = await folderOf(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(edited(found), { 'skills/deploy': false });
});

test('a copy with a link in it to somewhere else has no hash, and counts as edited', async () => {
  // Given
  const project = TempFolder.make();
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });
  link(path.join(project, '.floqix', 'skills', 'deploy', 'keys'), TempFolder.make());

  // When
  const { copies } = await folderOf(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(copies?.map(({ hash, edited }) => ({ hash, edited })), [{ hash: undefined, edited: true }]);
});

test("what Floqix has no record of writing isn't found", async () => {
  // Given
  const project = withUnrecorded();
  await folderOf(project).prepare();

  // When
  const found = await folderOf(project).copies(['skills/deploy', 'mcpServers/notes']);

  // Then
  assert.deepEqual(found, { copies: [] });
});

test('only the copies asked for are found', async () => {
  // Given
  const project = TempFolder.make();
  const files = [file('SKILL.md')];
  const mcpServers = [{ name: 'notes', config: {} }, { name: 'github', config: {} }];
  await folderOf(project).write({ skills: [{ name: 'deploy', files }, { name: 'review', files }], plugins: [{ name: 'review', files }], mcpServers });

  // When
  const { copies } = await folderOf(project).copies(['skills/review', 'mcpServers/notes', 'plugins/gone']);

  // Then
  assert.deepEqual(copies?.map(({ id }) => id), ['skills/review', 'mcpServers/notes']);
});

test('looking at the copies of a project without the folder makes nothing', async () => {
  // Given
  const project = TempFolder.make();

  // When
  const found = await folderOf(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual({ found, made: fs.readdirSync(project) }, { found: { copies: [] }, made: [] });
});

test("a project whose own folder isn't there says so, rather than that it has no copies", async () => {
  // Given
  const project = path.join(TempFolder.make(), 'gone');

  // When
  const found = await folderOf(project).copies(['skills/deploy']);

  // Then
  assert.deepEqual(found, { unavailable: 'no-folder' });
});

test('the copies of a project whose .floqix is a link are refused', async () => {
  // Given
  const project = TempFolder.make();
  link(path.join(project, '.floqix'), TempFolder.make());

  // When
  const finding = folderOf(project).copies(['skills/deploy']);

  // Then
  await assert.rejects(finding, /\.floqix is a link, so Floqix writes nothing there\./);
});

test('only the user can read what was written when', { skip: WINDOWS && 'Windows has no such modes' }, async () => {
  // Given
  const project = TempFolder.make();

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  assert.equal(fs.statSync(path.join(project, '.floqix', 'copies.json')).mode & 0o777, 0o600);
});

test('a folder Floqix may not write to is said in plain words', { skip: (WINDOWS || process.getuid?.() === 0) && 'every folder can be written to here' }, async (t) => {
  // Given
  const project = TempFolder.make();
  fs.chmodSync(project, 0o555);
  t.after(() => fs.chmodSync(project, 0o755));

  // When
  const writing = writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  await assert.rejects(writing, { message: "Floqix can't write to the project's folder." });
});

test('a script stays executable', { skip: WINDOWS && "Windows doesn't say which files are programs" }, async () => {
  // Given
  const project = TempFolder.make();

  // When
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md'), file('run.sh', '#!/bin/sh', true)] });

  // Then
  const modes = ['SKILL.md', 'run.sh'].map((each) => fs.statSync(path.join(project, '.floqix', 'skills', 'deploy', each)).mode & 0o100);
  assert.deepEqual(modes, [0, 0o100]);
});

test('MCP servers are written beside those there, each in place of the one by its name', async () => {
  // Given
  const project = TempFolder.make();
  await writeMcpServers(project, { name: 'github', config: { type: 'http', url: 'https://old.example.com' } }, { name: 'notes', config: { command: 'notes' } });

  // When
  await writeMcpServers(project, { name: 'github', config: { type: 'http', url: 'https://new.example.com', headers: { Authorization: 'Bearer t0ken' } } });

  // Then
  const expected = { mcpServers: { github: { type: 'http', url: 'https://new.example.com', headers: { Authorization: 'Bearer t0ken' } }, notes: { command: 'notes' } } };
  assert.deepEqual(JSON.parse(read(project, '.mcp.json')), expected);
});

test("a file of MCP servers that doesn't read as one is written anew", async () => {
  // Given
  const project = TempFolder.make();
  await folderOf(project).prepare();
  fs.writeFileSync(path.join(project, '.floqix', '.mcp.json'), '{ "mcpServers": ');

  // When
  await writeMcpServers(project, { name: 'notes', config: { command: 'notes' } });

  // Then
  assert.deepEqual(JSON.parse(read(project, '.mcp.json')), { mcpServers: { notes: { command: 'notes' } } });
});

test('only the user can read the MCP servers, which can hold a token', { skip: WINDOWS && 'Windows has no such modes' }, async () => {
  // Given
  const project = TempFolder.make();

  // When
  await writeMcpServers(project, { name: 'notes', config: { command: 'notes' } });

  // Then
  assert.equal(fs.statSync(path.join(project, '.floqix', '.mcp.json')).mode & 0o777, 0o600);
});

test('a copy whose name leads elsewhere, or is hidden, is refused', async () => {
  // Given
  const names = ['..', '', 'a/b', 'a\\b', '.hidden'];

  // When
  const written = await Promise.allSettled(names.map((name) => writeSkills(TempFolder.make(), { name, files: [] })));

  // Then
  const refused = written.map((each) => each.status === 'rejected' && /can't be called/.test(String(each.reason)));
  assert.deepEqual(refused, names.map(() => true));
});

test("a file outside the copy's folder is refused", async () => {
  // Given
  const project = TempFolder.make();

  // When
  const writing = writeSkills(project, { name: 'deploy', files: [file('SKILL.md'), file('../../escaped')] });

  // Then
  await assert.rejects(writing, /can't have a file at "\.\.\/\.\.\/escaped"/);
});

test('a folder that is a link is refused, and nothing is written where it leads', async () => {
  // Given
  const project = TempFolder.make();
  const elsewhere = TempFolder.make();
  link(path.join(project, '.floqix'), elsewhere);

  // When
  const said = await folderOf(project).prepare().catch(String);

  // Then
  assert.deepEqual({ refused: /is a link/.test(String(said)), written: fs.readdirSync(elsewhere) }, { refused: true, written: [] });
});

test('a folder whose skills are a link is refused, and nothing is written where it leads', async () => {
  // Given
  const project = TempFolder.make();
  const elsewhere = TempFolder.make();
  link(path.join(project, '.floqix', 'skills'), elsewhere);

  // When
  const said = await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] }).catch(String);

  // Then
  assert.deepEqual({ refused: /is a link/.test(String(said)), written: fs.readdirSync(elsewhere) }, { refused: true, written: [] });
});

test("a link in a copy's place is replaced, and what it leads to stays", async () => {
  // Given
  const project = TempFolder.make();
  const elsewhere = TempFolder.make();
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
  const project = TempFolder.make();
  const mine = path.join(TempFolder.make(), 'CLAUDE.md');
  fs.writeFileSync(mine, 'Mine');
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.symlinkSync(mine, path.join(project, '.floqix', 'CLAUDE.md'));

  // When
  await folderOf(project).prepare();

  // Then
  assert.deepEqual({ linked: fs.lstatSync(path.join(project, '.floqix', 'CLAUDE.md')).isSymbolicLink(), mine: fs.readFileSync(mine, 'utf8') }, { linked: false, mine: 'Mine' });
});

test('what else is in the folder stays, as the app’s own server does on an SSH host', async () => {
  // Given
  const home = TempFolder.make();
  fs.mkdirSync(path.join(home, '.floqix', 'server'), { recursive: true });
  fs.writeFileSync(path.join(home, '.floqix', 'server', 'main.ts'), 'run();');

  // When
  await writeSkills(home, { name: 'deploy', files: [file('SKILL.md')] });

  // Then
  assert.equal(read(home, 'server', 'main.ts'), 'run();');
});

test('the copies that are removed go, and the others stay', async () => {
  // Given
  const { folder } = await filled();

  // When
  await folder.remove(['skills/deploy', 'plugins/lint@acme', 'mcpServers/notes', 'skills/gone']);

  // Then
  assert.deepEqual(await folder.prepare(), { skills: ['review'], plugins: ['critic@acme'], mcpServers: ['github'] });
});

test('a copy that is removed leaves no record of when it was written', async () => {
  // Given
  const { project, folder } = await filled();

  // When
  await folder.remove(['skills/deploy', 'plugins/lint@acme', 'mcpServers/notes']);

  // Then
  assert.deepEqual(Object.keys(JSON.parse(read(project, 'copies.json'))).sort(), ['mcpServers/github', 'plugins/critic@acme', 'skills/review']);
});

test("a copy that is removed stays for another app that has it, and for that one's claude", async () => {
  // Given
  const { project, folder } = await filled();
  const theirs = folderOf(project, ANOTHER_APP);
  const files = [file('SKILL.md')];
  await theirs.write({ skills: [{ name: 'deploy', files }], plugins: [{ name: 'lint@acme', files }], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });
  const args = theirs.argsToLoad(PROJECT_ID, { skills: ['deploy'], plugins: [], mcpServers: [] }, path.join(TempFolder.make(), 'chat.mcp'), NOTHING_SET_UP);

  // When
  await folder.remove(['skills/deploy', 'plugins/lint@acme', 'mcpServers/notes']);

  // Then
  const left = { yours: await folder.prepare(), theirs: await theirs.prepare(), found: skillsFound(args) };
  const expected = {
    yours: { skills: ['review'], plugins: ['critic@acme'], mcpServers: ['github'] },
    theirs: { skills: ['deploy'], plugins: ['lint@acme'], mcpServers: ['notes'] },
    found: ['deploy'],
  };
  assert.deepEqual(left, expected);
});

test('a copy that two apps have is deleted, with its record, once both have removed it', async () => {
  // Given
  const project = TempFolder.make();
  const apps = [folderOf(project), folderOf(project, ANOTHER_APP)];
  for (const folder of apps) await folder.write({ skills: [{ name: 'deploy', files: [file('SKILL.md')] }], plugins: [], mcpServers: [] });

  // When
  for (const folder of apps) await folder.remove(['skills/deploy']);

  // Then
  assert.deepEqual({ skills: fs.readdirSync(path.join(project, '.floqix', 'skills')), records: JSON.parse(read(project, 'copies.json')) }, { skills: [], records: {} });
});

test('a copy that another program has open stays, with its record, and the others that are removed go', async (t) => {
  // Given
  const { project, folder } = await filled();
  const { rename } = fs.promises;
  t.mock.method(fs.promises, 'rename', (from: string, to: string) => {
    if (path.basename(from) === 'deploy') return Promise.reject(Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM', syscall: 'rename' }));
    return rename(from, to);
  });

  // When
  const problem = await folder.remove(['skills/deploy', 'skills/review', 'plugins/lint@acme', 'mcpServers/notes']).catch(String);
  const left = await folder.prepare();
  const recorded = Object.keys(JSON.parse(read(project, 'copies.json'))).sort();

  // Then
  const expected = {
    problem: "Error: Floqix can't replace the files there. Another program may be using them.",
    left: { skills: ['deploy'], plugins: ['critic@acme'], mcpServers: ['github'] },
    recorded: ['mcpServers/github', 'plugins/critic@acme', 'skills/deploy'],
  };
  assert.deepEqual({ problem, left, recorded }, expected);
});

test('a plugin that is in use stays, with its record', async () => {
  // Given
  const { folder } = await filled();

  // When
  await folder.remove(['plugins/lint@acme', 'plugins/critic@acme'], () => ['lint@acme']);

  // Then
  assert.deepEqual(edited(await folder.copies(['plugins/lint@acme', 'plugins/critic@acme'])), { 'plugins/lint@acme': false });
});

test('copies that are removed while others are written go, and the others are there', async () => {
  // Given
  const project = TempFolder.make();
  const servers = (kind: string) => ['notes', 'wiki', 'files', 'mail'].map((name) => ({ name: `${kind}-${name}`, config: { command: name } }));
  await writeMcpServers(project, ...servers('old'));

  // When
  await Promise.all([
    ...servers('old').map(({ name }) => folderOf(project).remove([`mcpServers/${name}`])),
    ...servers('new').map((server) => writeMcpServers(project, server)),
  ]);

  // Then
  assert.deepEqual((await folderOf(project).prepare()).mcpServers, ['new-files', 'new-mail', 'new-notes', 'new-wiki']);
});

test('removing copies from a project without the folder makes nothing', async () => {
  // Given
  const project = TempFolder.make();

  // When
  await folderOf(project).remove(['skills/deploy', 'plugins/lint@acme', 'mcpServers/notes']);

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('clearing the folder takes it out of the project, with the copies in it', async () => {
  // Given
  const { project, folder } = await filled();
  folder.argsToLoad(PROJECT_ID, { skills: ['deploy'], plugins: [], mcpServers: [] }, path.join(TempFolder.make(), 'chat.mcp'), NOTHING_SET_UP);

  // When
  await folder.clear();

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('copies that version 1.11.0 wrote, whose records name no app, are cleared too', async () => {
  // Given
  const project = TempFolder.make();
  await new FloqixFolder(project).write({ skills: [{ name: 'deploy', files: [file('SKILL.md')] }], plugins: [], mcpServers: [{ name: 'notes', config: { command: 'notes' } }] });

  // When
  await folderOf(project).clear();

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('a copy that was changed in the project stays as it is when the folder is cleared, and the others go', async () => {
  // Given
  const { project, folder } = await filled();
  fs.writeFileSync(path.join(project, '.floqix', 'skills', 'deploy', 'SKILL.md'), 'changed here');

  // When
  await folder.clear();

  // Then
  const left = { contents: await folder.prepare(), text: read(project, 'skills', 'deploy', 'SKILL.md') };
  assert.deepEqual(left, { contents: { skills: ['deploy'], plugins: [], mcpServers: [] }, text: 'changed here' });
});

test("another app's copies stay when the folder is cleared", async () => {
  // Given
  const { project, folder } = await filled();
  const theirs = folderOf(project, ANOTHER_APP);
  await theirs.write({ skills: [{ name: 'deploy', files: [file('SKILL.md')] }], plugins: [], mcpServers: [{ name: 'wiki', config: { command: 'wiki' } }] });

  // When
  await folder.clear();

  // Then
  assert.deepEqual([await theirs.prepare(), await folder.prepare()], [
    { skills: ['deploy'], plugins: [], mcpServers: ['wiki'] },
    { skills: [], plugins: [], mcpServers: [] },
  ]);
});

test('the folder is left as it is while a claude runs that was started with copies there', async () => {
  // Given
  const { folder } = await filled();
  const before = await folder.prepare();

  // When
  await folder.clear(() => true);

  // Then
  assert.deepEqual(await folder.prepare(), before);
});

test('a copy that another program has open stays when the folder is cleared, and the others go', async (t) => {
  // Given
  const { folder } = await filled();
  const { rename } = fs.promises;
  t.mock.method(fs.promises, 'rename', (from: string, to: string) => {
    if (path.basename(from) === 'lint@acme') return Promise.reject(Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM', syscall: 'rename' }));
    return rename(from, to);
  });

  // When
  const problem = await folder.clear().catch(String);

  // Then
  const expected = { problem: "Error: Floqix can't replace the files there. Another program may be using them.", left: { skills: [], plugins: ['lint@acme'], mcpServers: [] } };
  assert.deepEqual({ problem, left: await folder.prepare() }, expected);
});

test('what an interrupted copy and the system left there goes with the folder', async () => {
  // Given
  const { project, folder } = await filled();
  const left = [path.join('skills', '.partial-x1y2z3', 'new', 'SKILL.md'), path.join('skills', '.DS_Store'), 'Thumbs.db'];
  for (const at of left) {
    fs.mkdirSync(path.dirname(path.join(project, '.floqix', at)), { recursive: true });
    fs.writeFileSync(path.join(project, '.floqix', at), '');
  }

  // When
  await folder.clear();

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('what else is in the folder stays when it is cleared, as the host server does on an SSH host, and git still ignores it', async () => {
  // Given
  const { project, folder } = await filled();
  fs.mkdirSync(path.join(project, '.floqix', 'server'));

  // When
  await folder.clear();

  // Then
  assert.deepEqual(fs.readdirSync(path.join(project, '.floqix')).sort(), ['.gitignore', 'server']);
});

test('what Floqix has no record of writing where the copies go keeps the folder there', async () => {
  // Given
  const { project, folder } = await filled();
  fs.mkdirSync(path.join(project, '.floqix', 'skills', 'mine'));

  // When
  await folder.clear();

  // Then
  assert.deepEqual(fs.readdirSync(path.join(project, '.floqix', 'skills')), ['mine']);
});

test('a folder that Floqix did not make is not cleared', async () => {
  // Given
  const project = TempFolder.make();
  fs.mkdirSync(path.join(project, '.floqix'));
  fs.writeFileSync(path.join(project, '.floqix', 'CLAUDE.md'), 'Mine');

  // When
  await folderOf(project).clear();

  // Then
  assert.equal(read(project, 'CLAUDE.md'), 'Mine');
});

test('clearing a project without the folder makes nothing', async () => {
  // Given
  const project = TempFolder.make();

  // When
  await folderOf(project).clear();

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('clearing a folder that is a link is refused, and what it leads to stays', async () => {
  // Given
  const { project: elsewhere } = await filled();
  const project = TempFolder.make();
  link(path.join(project, '.floqix'), path.join(elsewhere, '.floqix'));

  // When
  const problem = await folderOf(project).clear().catch(String);

  // Then
  const left = await folderOf(elsewhere).prepare();
  assert.deepEqual({ problem, skills: left.skills }, { problem: 'Error: .floqix is a link, so Floqix writes nothing there.', skills: ['deploy', 'review'] });
});

test("clearing a folder that came with the project's repository is refused, and it stays", { skip: !HAS_GIT }, async () => {
  // Given
  const { project, folder } = await filled();
  execFileSync('git', ['init', '--quiet'], { cwd: project });
  execFileSync('git', ['add', '--force', path.join('.floqix', 'CLAUDE.md')], { cwd: project });

  // When
  const problem = await folder.clear().catch(String);

  // Then
  const isThere = fs.existsSync(path.join(project, '.floqix', 'skills', 'deploy', 'SKILL.md'));
  assert.deepEqual({ isRefused: /repository has a .floqix folder of its own/.test(String(problem)), isThere }, { isRefused: true, isThere: true });
});

test('claude is given the copies it is to load, but for one that is not there', async () => {
  // Given
  const { project, folder } = await filled();
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');

  // When
  const args = folder.argsToLoad(PROJECT_ID, { skills: ['deploy', 'gone'], plugins: ['critic@acme', 'gone@acme'], mcpServers: ['notes', 'gone'] }, mcpConfig, NOTHING_SET_UP);

  // Then
  const root = path.join(project, '.floqix');
  const skills = ['--add-dir', linksOf(project).folder, '--add-dir', path.join(root, 'skills')];
  assert.deepEqual(args, [...skills, '--plugin-dir', path.join(root, 'plugins', 'critic@acme'), '--mcp-config', mcpConfig]);
});

test('claude is given nothing for the kinds it is to load none of', async () => {
  // Given
  const { folder } = await filled();

  // When
  const args = folder.argsToLoad(PROJECT_ID, { skills: [], plugins: ['../../elsewhere'], mcpServers: ['gone'] }, path.join(TempFolder.make(), 'chat.mcp'), NOTHING_SET_UP);

  // Then
  assert.deepEqual(args, []);
});

test('claude is given nothing that Floqix has no record of writing for the app', async () => {
  // Given
  const contents = { skills: ['deploy'], plugins: ['lint@acme'], mcpServers: ['notes'] };
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');
  const unrecorded = withUnrecorded();
  await folderOf(unrecorded).prepare();
  const { project } = await filled();

  // When
  const args = [folderOf(unrecorded), folderOf(project, ANOTHER_APP)].map((folder) => folder.argsToLoad(PROJECT_ID, contents, mcpConfig, NOTHING_SET_UP));

  // Then
  assert.deepEqual(args, [[], []]);
});

test("claude finds each skill it is to load, and no other, as the last of the project's to start has them", async () => {
  // Given
  const { folder } = await filled();
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');
  folder.argsToLoad(PROJECT_ID, { skills: ['deploy'], plugins: [], mcpServers: [] }, mcpConfig, NOTHING_SET_UP);

  // When
  const args = folder.argsToLoad(PROJECT_ID, { skills: ['review'], plugins: [], mcpServers: [] }, mcpConfig, NOTHING_SET_UP);

  // Then
  assert.deepEqual(skillsFound(args), ['review']);
});

test('the claudes of two projects in one folder find the skills of their own, whichever starts last', async () => {
  // Given
  const { folder } = await filled();
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');
  const first = folder.argsToLoad(PROJECT_ID, { skills: ['deploy'], plugins: [], mcpServers: [] }, mcpConfig, NOTHING_SET_UP);

  // When
  const second = folder.argsToLoad(ANOTHER_PROJECT_ID, { skills: ['review'], plugins: [], mcpServers: [] }, mcpConfig, NOTHING_SET_UP);

  // Then
  assert.deepEqual([first, second].map(skillsFound), [['deploy'], ['review']]);
});

test('a claude that is to load nothing leaves the folder as it is', async () => {
  // Given
  const { folder } = await filled();
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');
  const before = folder.argsToLoad(PROJECT_ID, { skills: ['deploy'], plugins: [], mcpServers: [] }, mcpConfig, NOTHING_SET_UP);

  // When
  folder.argsToLoad(PROJECT_ID, { skills: [], plugins: [], mcpServers: [] }, mcpConfig, NOTHING_SET_UP);

  // Then
  assert.deepEqual(skillsFound(before), ['deploy']);
});

test('a skill that the project has by that name, or the user has as a personal one, is not loaded from its copy', async () => {
  // Given
  const { project, folder } = await filled();
  const claudeCode = TempFolder.make();
  fs.mkdirSync(path.join(project, '.claude', 'skills', 'deploy'), { recursive: true });
  fs.writeFileSync(path.join(project, '.claude', 'skills', 'deploy', 'SKILL.md'), '');
  fs.mkdirSync(path.join(claudeCode, 'skills', 'review'), { recursive: true });
  fs.writeFileSync(path.join(claudeCode, 'skills', 'review', 'SKILL.md'), '');

  // When
  const args = folder.argsToLoad(PROJECT_ID, { skills: ['deploy', 'review'], plugins: [], mcpServers: [] }, path.join(TempFolder.make(), 'chat.mcp'), { CLAUDE_CONFIG_DIR: claudeCode });

  // Then
  assert.deepEqual(args, []);
});

test('an MCP server that the project has by that name, or the user has set up there, is not loaded from its copy', async () => {
  // Given
  const { project, folder } = await filled();
  const claudeCode = TempFolder.make();
  fs.writeFileSync(path.join(project, '.mcp.json'), JSON.stringify({ mcpServers: { notes: { command: 'team-notes' } } }));
  fs.writeFileSync(path.join(claudeCode, '.claude.json'), JSON.stringify({ mcpServers: { github: { command: '/usr/bin/gh' } } }));

  // When
  const args = folder.argsToLoad(PROJECT_ID, { skills: [], plugins: [], mcpServers: ['notes', 'github'] }, path.join(TempFolder.make(), 'chat.mcp'), { CLAUDE_CONFIG_DIR: claudeCode });

  // Then
  assert.deepEqual(args, []);
});

test('claude no longer finds a skill once its copy is removed', async () => {
  // Given
  const { folder } = await filled();
  const args = folder.argsToLoad(PROJECT_ID, { skills: ['deploy', 'review'], plugins: [], mcpServers: [] }, path.join(TempFolder.make(), 'chat.mcp'), NOTHING_SET_UP);

  // When
  await folder.remove(['skills/deploy']);

  // Then
  assert.deepEqual(skillsFound(args), ['review']);
});

test('claude is given only the config of the MCP servers it is to load', async () => {
  // Given
  const { folder } = await filled();
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');

  // When
  folder.argsToLoad(PROJECT_ID, { skills: [], plugins: [], mcpServers: ['github'] }, mcpConfig, NOTHING_SET_UP);

  // Then
  assert.deepEqual(JSON.parse(fs.readFileSync(mcpConfig, 'utf8')), { mcpServers: { github: { command: 'gh' } } });
});

test('only the user can read the config claude is given, whoever could read the file there before', { skip: WINDOWS && 'Windows has no such modes' }, async () => {
  // Given
  const { folder } = await filled();
  const mcpConfig = path.join(TempFolder.make(), 'chat.mcp');
  fs.writeFileSync(mcpConfig, '', { mode: 0o644 });

  // When
  folder.argsToLoad(PROJECT_ID, { skills: [], plugins: [], mcpServers: ['github'] }, mcpConfig, NOTHING_SET_UP);

  // Then
  assert.equal(fs.statSync(mcpConfig).mode & 0o777, 0o600);
});

test('a folder with a link on the way to the skills for claude is refused, and nothing is written where it leads', async () => {
  // Given
  // A project for each folder on the way, with a link in its place.
  const way = [path.join('.floqix', 'links'), ...linksOf('').folders];
  const projects = await Promise.all(way.map(async (at) => ({ ...(await filled()), at, elsewhere: TempFolder.make() })));
  for (const { project, at, elsewhere } of projects) link(path.join(project, at), elsewhere);

  // When
  const said = projects.map(({ folder, elsewhere }) => {
    const load = () => folder.argsToLoad(PROJECT_ID, { skills: ['deploy'], plugins: [], mcpServers: [] }, path.join(elsewhere, 'chat.mcp'), NOTHING_SET_UP);
    return { refused: ThrownError.of(load) instanceof Refusal, written: fs.readdirSync(elsewhere) };
  });

  // Then
  assert.deepEqual(said, way.map(() => ({ refused: true, written: [] })));
});

test("a folder that came with the project's repository is refused, however its name is written", { skip: !HAS_GIT }, async () => {
  // Given
  const projects = ['.floqix/.mcp.json', '.Floqix/skills/deploy/SKILL.md'].map(repositoryWith);

  // When
  const said = await Promise.all(projects.flatMap((project) => [
    folderOf(project).prepare().catch(String),
    writeSkills(project, { name: 'deploy', files: [] }).catch(String),
    folderOf(project).copies(['mcpServers/notes']).catch(String),
    folderOf(project).remove(['mcpServers/notes']).catch(String),
  ]));

  // Then
  assert.deepEqual(said.filter((each) => !/has a \.floqix folder of its own, so Floqix doesn't use it/.test(String(each))), []);
});

test("a folder is refused where git can't tell whether it came with the project's repository", { skip: !HAS_GIT }, async () => {
  // Given
  const project = repositoryWith('.floqix/.mcp.json');
  fs.writeFileSync(path.join(project, '.git', 'index'), 'garbage');

  // When
  const making = folderOf(project).prepare();

  // Then
  await assert.rejects(making, /^Error: Floqix can't tell whether the project's repository has a \.floqix folder of its own, as Git fails there\. It says: fatal: .*index file/);
});

test("Floqix goes on using a folder of its own in a project's repository", { skip: !HAS_GIT }, async () => {
  // Given
  const project = repositoryWith('README.md');
  await writeSkills(project, { name: 'deploy', files: [file('SKILL.md')] });

  // When
  const contents = await folderOf(project).prepare();

  // Then
  assert.deepEqual(contents.skills, ['deploy']);
});

test("a project's folder that isn't there is refused, not made", async () => {
  // Given
  const project = path.join(TempFolder.make(), 'gone');

  // When
  const said = await folderOf(project).prepare().catch(String);

  // Then
  assert.deepEqual({ refused: /There's no folder at/.test(String(said)), there: fs.existsSync(project) }, { refused: true, there: false });
});
