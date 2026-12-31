// Tests for what a project has of its own for Claude (projectScope.ts). That Claude Code looks where they
// say was tried on claude 2.1.357.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ProjectScope } from './projectScope.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';

// Writes a skill called name in the .claude/skills of folder.
function writeSkill(folder: string, name: string) {
  writeSkillFile(path.join(folder, '.claude', 'skills', name));
}

function writeSkillFile(skill: string) {
  fs.mkdirSync(skill, { recursive: true });
  fs.writeFileSync(path.join(skill, 'SKILL.md'), '');
}

// Writes the .mcp.json of folder, with a server called name.
function writeMcpServer(folder: string, name: string) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, '.mcp.json'), JSON.stringify({ mcpServers: { [name]: { command: name } } }));
}

// A repository at code/shop in a new folder, with a project in its packages/web, and where each is.
function repository() {
  const code = path.join(TempFolder.make(), 'code');
  const root = path.join(code, 'shop');
  const project = path.join(root, 'packages', 'web');
  fs.mkdirSync(path.join(root, '.git'), { recursive: true });
  fs.mkdirSync(project, { recursive: true });
  return { code, root, packages: path.dirname(project), project };
}

test("in a repository, a project's skills are those of its folder and of each one above it, up to the root", () => {
  // Given
  const { code, root, packages, project } = repository();
  writeSkill(project, 'seed-data');
  writeSkill(packages, 'lint');
  writeSkill(root, 'deploy');
  writeSkill(code, 'notes');
  const scope = new ProjectScope(project);

  // When
  const own = ['seed-data', 'lint', 'deploy', 'notes', 'gone'].filter((name) => scope.hasSkill(name));

  // Then
  assert.deepEqual(own, ['seed-data', 'lint', 'deploy']);
});

test('without a repository, they are those of each folder up to the home folder, whose own are personal', () => {
  // Given
  const home = TempFolder.make();
  const project = path.join(home, 'work', 'shop');
  writeSkill(project, 'seed-data');
  writeSkill(path.dirname(project), 'deploy');
  writeSkill(home, 'notes');
  const scope = new ProjectScope(project, home);

  // When
  const own = ['seed-data', 'deploy', 'notes'].filter((name) => scope.hasSkill(name));

  // Then
  assert.deepEqual(own, ['seed-data', 'deploy']);
});

test("a skill is the project's where a link there leads to it, but not one elsewhere by its name", () => {
  // Given
  const { root, project } = repository();
  const [tools, downloads] = [path.join(root, 'tools', 'deploy'), path.join(TempFolder.make(), 'deploy')];
  writeSkillFile(tools);
  writeSkillFile(downloads);
  fs.mkdirSync(path.join(root, '.claude', 'skills'), { recursive: true });
  fs.symlinkSync(tools, path.join(root, '.claude', 'skills', 'deploy'), 'junction');
  const scope = new ProjectScope(project);

  // When
  const own = [tools, downloads].map((folder) => scope.includesSkill(folder));

  // Then
  assert.deepEqual(own, [true, false]);
});

test("a project's MCP servers are those of every folder above it, past the repository's root too", () => {
  // Given
  const { code, root, project } = repository();
  writeMcpServer(project, 'postgres');
  writeMcpServer(root, 'github');
  writeMcpServer(code, 'notes');

  // When
  const servers = new ProjectScope(project).mcpServers();

  // Then
  assert.deepEqual(servers, ['postgres', 'github', 'notes']);
});

test('a project reached through a link has what is above the folder that it leads to', () => {
  // Given
  const { root, project } = repository();
  writeSkill(root, 'deploy');
  const link = path.join(TempFolder.make(), 'web');
  fs.symlinkSync(project, link, 'junction');

  // When
  const own = new ProjectScope(link).hasSkill('deploy');

  // Then
  assert.equal(own, true);
});
