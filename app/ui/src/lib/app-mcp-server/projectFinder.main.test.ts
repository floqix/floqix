// Tests for finding the project Claude names (projectFinder.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { ProjectFinder } from './projectFinder.main.ts';
import { ProjectSessions } from './projectSessions.main.ts';

// Finds a project among Garden, on the local machine, and two called shop-api, on the hosts
// whose IDs are on: 1, a container on build-box, or 2, the SSH host gpu-1.
function finder(on: [number, number] = [1, 2]) {
  const saved = new MockSavedTabs();
  saved.addHost({ id: 1, name: 'build-box', address: 'build-box' });
  saved.addHost({ id: 2, name: 'gpu-1', address: 'gpu-1', linux: { user: 'dev', port: 22 } });
  on.forEach((hostId, index) => saved.addProject({ id: 2 + index, name: 'shop-api', hostId }));
  return new ProjectFinder(ProjectSessions.of(saved.allSessions()));
}

test('it finds a project by its name, in capitals or not, and by its name and machine', () => {
  // Given
  const names = ['Garden', ' garden ', "Garden | the user's local machine", 'shop-api | SSH host gpu-1', 'No project'];

  // When
  const found = names.map((name) => finder().find(name)?.id);

  // Then
  assert.deepEqual(found, [1, 1, 1, 3, undefined]);
});

test('for a name that none has, Claude is told which there are', () => {
  // Given
  const name = 'Kitchen';

  // When
  const text = finder().find(name) ?? finder().notFound(name);

  // Then
  const projects = [
    "No project | the user's local machine",
    "Garden | the user's local machine",
    'shop-api | container on build-box',
    'shop-api | SSH host gpu-1',
  ];
  assert.equal(text, `No project is called Kitchen. These are the projects, each with its machine:\n${projects.join('\n')}`);
});

test('for a name that several have, Claude is told to give the machine too', () => {
  // Given
  const name = 'shop-api';

  // When
  const text = finder().find(name) ?? finder().notFound(name);

  // Then
  const projects = ['shop-api | container on build-box', 'shop-api | SSH host gpu-1'];
  assert.equal(text, `2 projects are called shop-api. Give the one you mean with its machine, as here:\n${projects.join('\n')}`);
});

test('for a name that several have on one machine, Claude is told that no name tells them apart', () => {
  // Given
  const name = 'shop-api';

  // When
  const text = finder([1, 1]).find(name) ?? finder([1, 1]).notFound(name);

  // Then
  assert.equal(text, '2 projects are called shop-api on the same machine, so no name tells them apart. The user can rename one in Floqix.');
});
