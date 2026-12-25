import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import type { SkillFile } from '../interfaces/SkillFile.ts';
import { SkillHash } from '../skillHash.ts';
import { Testing } from '../testing.ts';
import { SyncedSkills } from './syncedSkills.ts';

const HAS_GIT = !spawnSync('git', ['--version']).error;
const WINDOWS = process.platform === 'win32';

// A file of a skill, with text in it.
function file(at: string, text: string, executable = false): SkillFile {
  return { path: at, data: Buffer.from(text).toString('base64'), executable };
}

// Where the skill called name is in the sync folder of the project in folder.
function skillIn(folder: string, name: string) {
  return path.join(folder, 'floqix_skill_sync', '.claude', 'skills', name);
}

test('a skill is written where claude loads skills from the sync folder', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', 'Read PDFs.')]);

  // Then
  assert.equal(fs.readFileSync(path.join(skillIn(project, 'pdf'), 'SKILL.md'), 'utf8'), 'Read PDFs.');
});

test('the list has each skill with the hash of its files', async () => {
  // Given
  const project = Testing.tempFolder();
  await SyncedSkills.write(project, 'pdf', [file('scripts/read.py', 'print()'), file('SKILL.md', 'Read PDFs.')]);

  // When
  const listed = await SyncedSkills.list(project);

  // Then
  const hash = SkillHash.of([
    { path: 'SKILL.md', data: Buffer.from('Read PDFs.') },
    { path: 'scripts/read.py', data: Buffer.from('print()') },
  ]);
  assert.deepEqual(listed, [{ name: 'pdf', hash }]);
});

test('a project with no sync folder has no skills', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const listed = await SyncedSkills.list(project);

  // Then
  assert.deepEqual(listed, []);
});

test('writing a skill again leaves none of its old files', async () => {
  // Given
  const project = Testing.tempFolder();
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', 'Old'), file('old.md', 'Old')]);

  // When
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', 'New')]);

  // Then
  assert.deepEqual(fs.readdirSync(skillIn(project, 'pdf')), ['SKILL.md']);
});

test('a script stays executable', { skip: WINDOWS }, async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', ''), file('run.sh', '#!/bin/sh', true)]);

  // Then
  assert.equal(fs.statSync(path.join(skillIn(project, 'pdf'), 'run.sh')).mode & 0o100, 0o100);
});

test('git status shows nothing of the sync folder', { skip: !HAS_GIT }, async () => {
  // Given
  const project = Testing.tempFolder();
  execFileSync('git', ['init', '--quiet'], { cwd: project });

  // When
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);

  // Then
  assert.equal(execFileSync('git', ['status', '--short'], { cwd: project, encoding: 'utf8' }), '');
});

test('writing a second skill excludes the sync folder from git only once', { skip: !HAS_GIT }, async () => {
  // Given
  const project = Testing.tempFolder();
  execFileSync('git', ['init', '--quiet'], { cwd: project });
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);

  // When
  await SyncedSkills.write(project, 'docx', [file('SKILL.md', '')]);

  // Then
  const lines = fs.readFileSync(path.join(project, '.git', 'info', 'exclude'), 'utf8').split('\n');
  assert.equal(lines.filter((line) => line === 'floqix_skill_sync/').length, 1);
});

test('removing the last skill removes the sync folder', async () => {
  // Given
  const project = Testing.tempFolder();
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);

  // When
  await SyncedSkills.remove(project, 'pdf');

  // Then
  assert.deepEqual(fs.readdirSync(project), []);
});

test('removing a skill leaves the others', async () => {
  // Given
  const project = Testing.tempFolder();
  await SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);
  await SyncedSkills.write(project, 'docx', [file('SKILL.md', '')]);

  // When
  await SyncedSkills.remove(project, 'pdf');

  // Then
  assert.deepEqual(fs.readdirSync(path.dirname(skillIn(project, 'pdf'))), ['docx']);
});

test("a file outside the skill's folder is refused", async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const writing = SyncedSkills.write(project, 'pdf', [file('../../escaped', '')]);

  // Then
  await assert.rejects(writing, /can't be at/);
});

test('a name that leads elsewhere is refused', async () => {
  // Given
  const project = Testing.tempFolder();

  // When
  const removing = SyncedSkills.remove(project, '..');

  // Then
  await assert.rejects(removing, /can't be called/);
});

test('a sync folder that is a link is refused', { skip: WINDOWS }, async () => {
  // Given
  const project = Testing.tempFolder();
  fs.symlinkSync(Testing.tempFolder(), path.join(project, 'floqix_skill_sync'));

  // When
  const writing = SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);

  // Then
  await assert.rejects(writing, /is a link/);
});

test("a project's folder that isn't there is refused, not made", async () => {
  // Given
  const project = path.join(Testing.tempFolder(), 'gone');

  // When
  const writing = SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);

  // Then
  await assert.rejects(writing, /There's no folder at/);
});

test("a folder the user can't write in is refused, saying so", { skip: WINDOWS || process.getuid?.() === 0 }, async (t) => {
  // Given
  const project = Testing.tempFolder();
  fs.chmodSync(project, 0o555);
  t.after(() => fs.chmodSync(project, 0o755));

  // When
  const writing = SyncedSkills.write(project, 'pdf', [file('SKILL.md', '')]);

  // Then
  await assert.rejects(writing, /^Error: The user .+ can't write in /);
});
