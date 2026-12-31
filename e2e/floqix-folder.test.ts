// The .floqix folder that the app keeps in each project, here on the local machine: it says not
// to modify it, and holds copies of the skills in your list on the Skills page, of one you add
// there, and of the MCP servers you've added to Claude Code, as the mock claude has them (see
// app/ui/src/components/skills-page/lib/floqix-folders/). None of it shows in the window, so each
// test reads the folder. remote-hosts/floqix-folder.test.ts has the same on containers and SSH
// hosts.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { ProjectCopies } from './lib/projectCopies.ts';

const TIMEOUT = 300_000;

// The SKILL.md of the skill named name.
function skillFile(name: string) {
  return `---\nname: ${name}\ndescription: Tends the ${name}.\n---\n\nTend the ${name}.\n`;
}

// Puts the skills named names in the list on the Skills page, for the app to start with, each
// in a folder of library.
function listSkills(folders: AppFolders, names: string[]) {
  const skills = names.map((name) => path.dirname(folders.write(['library', name, 'SKILL.md'], skillFile(name))));
  folders.write(['data', 'skills.json'], JSON.stringify({ skills }));
}

// Gives the app a project for each of names to start with, in the folder by that name.
function addProjects(folders: AppFolders, names: string[]) {
  const projects = names.map((name, index) => ({ id: index + 1, name, path: folders.folder(name), open: true }));
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1' }], selectedId: 1, nextId: 2, projects, nextProjectId: names.length + 1 });
}

// Creates a project named name in folder, on the local machine, through app's New project.
async function createProject(app: App, name: string, folder: string) {
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });
  await app.click({ name: 'My project' });
  await app.type(name);
  await app.press('Tab');
  await app.type(folder);
  await app.click({ selector: 'button', name: 'Create project' });
}

test('a project gets a .floqix folder that says not to modify it, with a copy of each skill in your list and a record of them', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost', 'seeds']);
  addProjects(folders, ['garden']);

  // When
  await folders.startApp();
  const files = await new ProjectCopies(folders, 'garden').made('skills/seeds');

  // Then
  const expected = {
    '.gitignore': "# Floqix keeps this folder out of Git, as an MCP server's settings can hold a token.\n*\n",
    'CLAUDE.md': '# DO NOT modify this directory\n\nFloqix updates it automatically, and any changes made here will be overwritten.\n\nIt holds copies of your skills, plugins and MCP servers.\n',
    'copies.json': ['skills/compost', 'skills/seeds'],
    'skills/compost/SKILL.md': skillFile('compost'),
    'skills/seeds/SKILL.md': skillFile('seeds'),
  };
  assert.deepEqual({ ...files, 'copies.json': ProjectCopies.idsIn(files) }, expected);
});

test('a skill you add on the Skills page is copied to each of your projects, with its supporting files', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  addProjects(folders, ['garden', 'orchard']);
  folders.write(['library', 'compost', 'SKILL.md'], skillFile('compost'));
  folders.write(['library', 'compost', 'scripts', 'turn.sh'], '#!/bin/sh\necho Turned\n');
  const app = await folders.startApp({ args: [`--pick-folder=${folders.folder('library')}`] });
  await app.click({ selector: 'button', name: 'Skills' });

  // When
  await app.click({ selector: 'button', name: 'Add skills', nth: 0 });
  await app.click({ selector: 'button', name: 'Add 1 skill' });
  const copies = await Promise.all(['garden', 'orchard'].map((project) => new ProjectCopies(folders, project).made('skills/compost')));

  // Then
  const paths = ['.gitignore', 'CLAUDE.md', 'copies.json', 'skills/compost/SKILL.md', 'skills/compost/scripts/turn.sh'];
  assert.deepEqual(copies.map((files) => Object.keys(files).sort()), [paths, paths]);
});

test("the MCP servers you've added to Claude Code are copied with their settings, but not your claude.ai connectors", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  addProjects(folders, ['garden']);

  // When
  await folders.startApp({ summingClaude: true });
  const files = await new ProjectCopies(folders, 'garden').made('mcpServers/notes-db');

  // Then
  assert.deepEqual(JSON.parse(files['.mcp.json']), {
    mcpServers: {
      github: { type: 'http', url: 'https://api.githubcopilot.com/mcp/' },
      sentry: { type: 'http', url: 'https://mcp.sentry.dev/mcp' },
      'notes-db': { type: 'stdio', command: 'node', args: ['tools/notes-db.js'] },
    },
  });
});

test('a new project gets its .floqix folder, with the skills in your list, as you create it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  const app = await folders.startApp();

  // When
  await createProject(app, 'Garden', folders.folder('garden'));
  const files = await new ProjectCopies(folders, 'garden').made('skills/compost');

  // Then
  assert.deepEqual(Object.keys(files).sort(), ['.gitignore', 'CLAUDE.md', 'copies.json', 'skills/compost/SKILL.md']);
});

test("a folder that came with someone else's copies gets yours in their place as you add it as a project", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  const copies = new ProjectCopies(folders, 'garden');
  copies.change('skills/compost/SKILL.md', skillFile('someone else'));
  const record = { apps: ['someone-elses'], copies: { 'skills/compost': { hash: 'from-elsewhere', writtenAt: '2026-01-01T00:00:00.000Z' } } };
  copies.change('copies.json', JSON.stringify(record));
  const app = await folders.startApp();

  // When
  await createProject(app, 'Garden', folders.folder('garden'));
  await app.find({ pattern: /^Synced just now/ });

  // Then
  assert.equal(copies.files()['skills/compost/SKILL.md'], skillFile('compost'));
});

test('a folder that was a project of yours before gets its copies anew, as yours are now, as you add it again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  addProjects(folders, ['garden']);
  const copies = new ProjectCopies(folders, 'garden');
  const before = await folders.startApp();
  await copies.made('skills/compost');
  await before.close();
  addProjects(folders, []);
  const yours = `${skillFile('compost')}\nWater it.\n`;
  folders.write(['library', 'compost', 'SKILL.md'], yours);
  const app = await folders.startApp();

  // When
  await createProject(app, 'Garden', folders.folder('garden'));
  await app.find({ pattern: /^Synced just now/ });

  // Then
  assert.equal(copies.files()['skills/compost/SKILL.md'], yours);
});
