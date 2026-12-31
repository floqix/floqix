// Tests for the projects with their sessions, as the app's own tools go by them
// (projectSessions.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { ProjectSessions } from './projectSessions.main.ts';

test('the sessions in no project come first, then the projects on the local machine, then those on each host', () => {
  // Given
  const saved = new MockSavedTabs();
  saved.addHost({ id: 1, name: 'build-box', address: 'build-box' });
  saved.addProject({ id: 2, name: 'shop-api', hostId: 1 });
  saved.addProject({ id: 3, name: 'docs' });
  saved.addSession({ id: 4, title: 'Add rate limiting', projectId: 2 });

  // When
  const projects = ProjectSessions.of(saved.allSessions());

  // Then
  assert.deepEqual(
    projects.map((project) => ({ id: project.id, heading: project.heading(), sessions: project.sessions.map(({ title }) => title) })),
    [
      { id: undefined, heading: "No project | the user's local machine", sessions: ['Session 2'] },
      { id: 1, heading: "Garden | the user's local machine", sessions: ['Water the tomatoes'] },
      { id: 3, heading: "docs | the user's local machine", sessions: [] },
      { id: 2, heading: 'shop-api | container on build-box', sessions: ['Add rate limiting'] },
    ],
  );
});

test('a project with only its sessions in one state is the same project', () => {
  // Given
  const saved = new MockSavedTabs();
  saved.addSession({ id: 4, title: 'Prune the roses', projectId: 1 });
  saved.working = [4];
  const [, garden] = ProjectSessions.of(saved.allSessions());

  // When
  const working = garden.inState('Working');

  // Then
  assert.deepEqual({ id: working.id, heading: working.heading(), sessions: working.sessions.map(({ title }) => title) }, { id: 1, heading: garden.heading(), sessions: ['Prune the roses'] });
});

test('a session is found in its project, or among those in none, and one that is gone in neither', () => {
  // Given
  const projects = ProjectSessions.of(new MockSavedTabs().allSessions());

  // When
  const found = [MockSavedTabs.ON_TASK, MockSavedTabs.ON_NO_TASK, 99, undefined].map((id) => ProjectSessions.withSession(projects, id)?.name);

  // Then
  assert.deepEqual(found, ['Garden', 'No project', undefined, undefined]);
});

test('in no state, a project has all its sessions', () => {
  // Given
  const [, garden] = ProjectSessions.of(new MockSavedTabs().allSessions());

  // When
  const all = garden.inState(undefined);

  // Then
  assert.deepEqual(all, garden);
});
