import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SyncedSkills } from '../../../host/src/synced-skills/syncedSkills.ts';
import type { Host } from './interfaces/Host.ts';
import type { Project } from './interfaces/Project.ts';
import { SyncTargets } from './syncTargets.ts';

const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const SSH_HOST: Host = { id: 2, name: 'gpu-box', address: 'gpu-box', reach: 'floqix@gpu-box', linux: { user: 'dev', port: 22 } };

// A project called name in the folder path, on the host with the ID hostId.
function project(name: string, path: string, hostId?: number): Project {
  return { id: name.length, name, path, open: true, hostId };
}

test('a container is one target, whatever projects it has', () => {
  // Given
  const projects = [project('pantry', '/workspace', 1), project('garden', '/workspace', 1)];

  // When
  const targets = SyncTargets.of([CONTAINER], projects);

  // Then
  assert.deepEqual(targets, [{ host: CONTAINER, folder: '/workspace' }]);
});

test('a project in a container outside the folder the others share is a target of its own', () => {
  // Given
  const projects = [project('pantry', '/workspace', 1), project('site', '/home/gardener/site', 1)];

  // When
  const targets = SyncTargets.of([CONTAINER], projects);

  // Then
  assert.deepEqual(targets.map(SyncTargets.nameOf), ['build-box', 'build-box, site']);
});

test('an SSH host has a target for each folder its projects are in', () => {
  // Given
  const projects = [project('pantry', '/home/dev/pantry', 2), project('again', '/home/dev/pantry', 2), project('garden', '/home/dev/garden', 2), project('local', '/home/me/local')];

  // When
  const targets = SyncTargets.of([SSH_HOST], projects);

  // Then
  assert.deepEqual(targets.map(SyncTargets.nameOf), ['gpu-box, pantry', 'gpu-box, garden']);
});

test('a host that was never set up has no targets', () => {
  // Given
  const host = { ...CONTAINER, reach: undefined };

  // When
  const targets = SyncTargets.of([host], []);

  // Then
  assert.deepEqual(targets, []);
});

test("a fork in a worktree has the skills of its project's folder", () => {
  // Given
  const folders = ['/home/dev/pantry', '/home/dev/pantry/.claude/worktrees/fork-2', '/home/dev/mono/.claude/worktrees/fork-1/apps/web'];

  // When
  const projects = folders.map(SyncTargets.projectFolder);

  // Then
  assert.deepEqual(projects, ['/home/dev/pantry', '/home/dev/pantry', '/home/dev/mono/apps/web']);
});

test('the page and the host server call the sync folder the same', () => {
  // Given
  const target = { host: CONTAINER, folder: '/workspace' };

  // When
  const folder = SyncTargets.syncFolder(target);

  // Then
  assert.equal(folder, `/workspace/${SyncedSkills.FOLDER}`);
});
