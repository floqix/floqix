// Tests for the skills in your list as the + menu lists them for a chat's session
// (skillsInSession.main.ts).
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { Testing } from '../../../../../host/src/testing.ts';
import type { Skill } from '../../../lib/bridge.ts';
import { ProjectSwitches } from '../../../lib/projectSwitches.ts';
import { MockClaudeMcp } from './claude-mcp/mockClaudeMcp.main.ts';
import { HostSessionCustomizations } from './floqix-folders/session-customizations/hostSessionCustomizations.main.ts';
import { LocalSessionCustomizations } from './floqix-folders/session-customizations/localSessionCustomizations.main.ts';
import { SkillsInSession } from './skillsInSession.main.ts';

// What a session has to load, which the list doesn't ask for.
const load = async () => ({ folder: '', skills: [], plugins: [], mcpServers: [] });

function skill(folder: string): Skill {
  return { path: folder, name: path.basename(folder), description: '', instructions: '', files: [], scope: 'other', place: '' };
}

// A project with a skill of its own, seed-data, which is in your list with pdf, a skill from
// somewhere else.
function projectWithSkill() {
  const project = Testing.tempFolder();
  return { project, seedData: path.join(project, '.claude', 'skills', 'seed-data'), pdf: path.resolve('/home/sam/skills/pdf') };
}

test("in no project, Claude has the skills that Claude Code finds in the session's folder", () => {
  // Given
  const { project, seedData, pdf } = projectWithSkill();

  // When
  const listed = SkillsInSession.of([skill(seedData), skill(pdf)], { folder: project });

  // Then
  assert.deepEqual(listed, [
    { path: seedData, name: 'seed-data', description: '', always: 'project' },
    { path: pdf, name: 'pdf', description: '' },
  ]);
});

test('in a project, Claude has the skills that are on there alone, even of those that Claude Code would find', () => {
  // Given
  const { project, seedData, pdf } = projectWithSkill();
  const switches = new ProjectSwitches(['skills/seed-data']);
  const customizations = new LocalSessionCustomizations({ switches, skillFolders: [seedData, pdf], load }, project, new MockClaudeMcp());

  // When
  const listed = SkillsInSession.of([skill(seedData), skill(pdf)], { folder: project, customizations });

  // Then
  assert.deepEqual(listed, [
    { path: seedData, name: 'seed-data', description: '', isOnInProject: false },
    { path: pdf, name: 'pdf', description: '', isOnInProject: true },
  ]);
});

test('in a project on a host, too, Claude has the skills that are on there', () => {
  // Given
  const { seedData, pdf } = projectWithSkill();
  const customizations = new HostSessionCustomizations({ switches: new ProjectSwitches(['skills/seed-data']), skillFolders: [seedData, pdf], load });

  // When
  const listed = SkillsInSession.of([skill(seedData), skill(pdf)], { customizations });

  // Then
  assert.deepEqual(listed, [
    { path: seedData, name: 'seed-data', description: '', isOnInProject: false },
    { path: pdf, name: 'pdf', description: '', isOnInProject: true },
  ]);
});

test("a skill whose folder is gone isn't listed", () => {
  // Given
  const gone: Skill = { ...skill(path.resolve('/home/sam/skills/pdf')), missing: true };

  // When
  const listed = SkillsInSession.of([gone], { folder: Testing.tempFolder() });

  // Then
  assert.deepEqual(listed, []);
});
