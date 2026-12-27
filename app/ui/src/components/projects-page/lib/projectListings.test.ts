// Tests for the rows of the Projects page's table (projectListings.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host, Project, Tab } from '../../../lib/bridge.ts';
import type { ProjectListing } from './ProjectListing.ts';
import { LastActiveColumn } from './project-column/lastActiveColumn.ts';
import { ProjectFolderColumn } from './project-column/projectFolderColumn.ts';
import { ProjectHostColumn } from './project-column/projectHostColumn.ts';
import { ProjectNameColumn } from './project-column/projectNameColumn.ts';
import { ProjectListings, type ProjectSort } from './projectListings.ts';

const CONTAINER: Host = { id: 1, name: 'devbox', address: 'devbox' };
const SSH_HOST: Host = { id: 2, name: 'atlas', address: '10.0.4.12', linux: { user: 'dev', port: 2222 } };
const WEB_SHOP: Project = { id: 1, name: 'Web shop', path: 'C:\\code\\web-shop', open: true };
const DOCS: Project = { id: 2, name: 'Docs', path: 'C:\\code\\website', open: true };
const NEVER_USED: Project = { id: 3, name: 'Landing page', path: 'C:\\code\\landing-page', open: true };
const BILLING: Project = { id: 4, name: 'Billing', path: '/workspace', open: true, hostId: 1 };
const RANKING: Project = { id: 5, name: 'Ranking', path: '/home/dev/ranking', open: true, hostId: 2 };
const TABS: Tab[] = [
  { id: 1, title: 'In no project', projectId: null, lastMessageAt: 900 },
  { id: 2, title: 'Checkout', projectId: 1, lastMessageAt: 100 },
  { id: 3, title: 'Prices', projectId: 1, lastMessageAt: 400 },
  { id: 4, title: 'Not asked anything yet', projectId: 1 },
  { id: 5, title: 'Guide', projectId: 2, lastMessageAt: 500 },
  { id: 6, title: 'Invoices', projectId: 4, lastMessageAt: 200, folder: '/worktrees/invoices' },
  { id: 7, title: 'Rankers', projectId: 5, lastMessageAt: 300 },
];

// The rows of projects, with the hosts and the sessions above.
function rows(projects: Project[]) {
  return ProjectListings.of({ projects, hosts: [CONTAINER, SSH_HOST], tabs: TABS });
}

function names(listings: ProjectListing[]) {
  return listings.map(({ project }) => project.name);
}

test('a row has its project, the host it is on, and when you last sent a message in it', () => {
  // Given
  const projects = [WEB_SHOP, NEVER_USED, BILLING];

  // When
  const listings = rows(projects);

  // Then
  const expected: ProjectListing[] = [
    { project: WEB_SHOP, host: undefined, hasWorktrees: false, lastActiveAt: 400 },
    { project: NEVER_USED, host: undefined, hasWorktrees: false, lastActiveAt: undefined },
    { project: BILLING, host: CONTAINER, hasWorktrees: true, lastActiveAt: 200 },
  ];
  assert.deepEqual(listings, expected);
});

test('the table has a Host column only once a project is on a host', () => {
  // Given
  const sets = [[], [WEB_SHOP, DOCS], [WEB_SHOP, BILLING]];

  // When
  const onHosts = sets.map((projects) => ProjectListings.onHosts(rows(projects)));

  // Then
  assert.deepEqual(onHosts, [false, false, true]);
});

test('the search finds a project by its name, its folder or its host, in any case', () => {
  // Given
  const listings = rows([WEB_SHOP, DOCS, BILLING, RANKING]);

  // When
  const found = ['  docs ', 'WEB', 'devbox', 'local', 'nothing', ''].map((query) => names(ProjectListings.matching(listings, query)));

  // Then
  assert.deepEqual(found, [['Docs'], ['Web shop', 'Docs'], ['Billing'], ['Web shop', 'Docs'], [], ['Web shop', 'Docs', 'Billing', 'Ranking']]);
});

test('the search finds nothing by Local machine while the table has no Host column', () => {
  // Given
  const listings = rows([WEB_SHOP, DOCS]);

  // When
  const found = ProjectListings.matching(listings, 'machine');

  // Then
  assert.deepEqual(found, []);
});

test('the page opens with the projects you were last in first, and those you never were last', () => {
  // Given
  const listings = rows([NEVER_USED, WEB_SHOP, DOCS, BILLING, RANKING]);

  // When
  const sorted = ProjectListings.sorted(listings, ProjectListings.LATEST_FIRST);

  // Then
  assert.deepEqual(names(sorted), ['Docs', 'Web shop', 'Ranking', 'Billing', 'Landing page']);
});

test('each column sorts the projects one way and the other', () => {
  // Given
  const listings = rows([WEB_SHOP, NEVER_USED, BILLING]);
  const sorts: ProjectSort[] = [
    { column: new ProjectNameColumn(), ascending: true },
    { column: new ProjectNameColumn(), ascending: false },
    { column: new ProjectFolderColumn(), ascending: true },
    { column: new ProjectFolderColumn(), ascending: false },
    { column: new LastActiveColumn(), ascending: true },
  ];

  // When
  const sorted = sorts.map((sort) => names(ProjectListings.sorted(listings, sort)));

  // Then
  const expected = [
    ['Billing', 'Landing page', 'Web shop'],
    ['Web shop', 'Landing page', 'Billing'],
    ['Billing', 'Landing page', 'Web shop'],
    ['Web shop', 'Landing page', 'Billing'],
    ['Landing page', 'Billing', 'Web shop'],
  ];
  assert.deepEqual(sorted, expected);
});

test('sorted by host, the local machine comes first, then the hosts by name, the latest first on each', () => {
  // Given
  const listings = rows([BILLING, NEVER_USED, WEB_SHOP, DOCS, RANKING]);

  // When
  const sorted = [true, false].map((ascending) => names(ProjectListings.sorted(listings, { column: new ProjectHostColumn(), ascending })));

  // Then
  const expected = [
    ['Docs', 'Web shop', 'Landing page', 'Ranking', 'Billing'],
    ['Billing', 'Ranking', 'Docs', 'Web shop', 'Landing page'],
  ];
  assert.deepEqual(sorted, expected);
});
