// Tests for the projects' pages that are open, one over the other (projectPageList.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { OpenProjectPage } from '../../../../lib/interfaces/OpenProjectPage.ts';
import { ProjectPageTabs } from '../../../../lib/project-tabs/projectPageTabs.ts';
import { ProjectPageList } from './projectPageList.ts';

const GARDEN: OpenProjectPage = { projectId: 1, tab: ProjectPageTabs.SKILLS };
const KITCHEN: OpenProjectPage = { projectId: 2, tab: ProjectPageTabs.SETTINGS };

test("a project's page opens over those that are open", () => {
  // Given
  const pages = [GARDEN];

  // When
  const opened = ProjectPageList.withOpened(pages, KITCHEN);

  // Then
  assert.deepEqual(opened, [GARDEN, KITCHEN]);
});

test("a project's page that's open under another comes out from under it, on the tab it's opened on", () => {
  // Given
  const pages = [GARDEN, KITCHEN];

  // When
  const opened = ProjectPageList.withOpened(pages, { projectId: 1, tab: ProjectPageTabs.SETTINGS });

  // Then
  assert.deepEqual(opened, [KITCHEN, { projectId: 1, tab: ProjectPageTabs.SETTINGS }]);
});

test('only the page that shows goes to another of its tabs', () => {
  // Given
  const pages = [GARDEN, KITCHEN];

  // When
  const changed = ProjectPageList.onTab(pages, ProjectPageTabs.SKILLS);

  // Then
  assert.deepEqual(changed, [GARDEN, { projectId: 2, tab: ProjectPageTabs.SKILLS }]);
});

test('going back shows the page under the one that showed', () => {
  // Given
  const pages = [GARDEN, KITCHEN];

  // When
  const left = ProjectPageList.withoutLast(pages);

  // Then
  assert.deepEqual(left, [GARDEN]);
});

test('the pages of projects that are deleted go with them', () => {
  // Given
  const pages = [GARDEN, KITCHEN];

  // When
  const left = ProjectPageList.withoutProjects(pages, [1, 3]);

  // Then
  assert.deepEqual(left, [KITCHEN]);
});

test('deleting a project without an open page leaves the list as it is', () => {
  // Given
  const pages = [GARDEN, KITCHEN];

  // When
  const left = ProjectPageList.withoutProjects(pages, [3]);

  // Then
  assert.equal(left, pages);
});
