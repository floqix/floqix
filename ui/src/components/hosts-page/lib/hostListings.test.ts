// Tests for the rows of the Hosts page's table (hostListings.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host, HostStatus, Project, Tab } from '../../../lib/bridge.ts';
import { HostListings } from './hostListings.ts';

const KEY = 'ssh-ed25519 AAAA';
const CONTAINER: Host = { id: 1, name: 'build-box', address: 'build-box', reach: `claude@build-box:2222 ${KEY}` };
const SSH_HOST: Host = { id: 2, name: 'gpu-01', address: '10.0.4.12', reach: `floqix@10.0.4.12:2222 ${KEY}`, linux: { user: 'dev', port: 2222 } };
const PROJECTS: Project[] = [
  { id: 1, name: 'Website', path: '/website', open: true },
  { id: 2, name: 'API', path: '/workspace', open: true, hostId: 1 },
];
const TABS: Tab[] = [
  { id: 1, title: 'Loose', projectId: null },
  { id: 2, title: 'Local', projectId: 1 },
  { id: 3, title: 'Remote', projectId: 2, asking: true },
];

// The rows of hosts, with the projects and sessions above, every host at status, with Claude
// installed and signed in there or not (canWork).
function rows(hosts: Host[], status: HostStatus = 'connected', canWork = true) {
  return HostListings.of({ hosts, projects: PROJECTS, tabs: TABS }, () => status, () => canWork);
}

test("each session is on its project's host, or on the local machine", () => {
  // Given
  const hosts = [CONTAINER, SSH_HOST];

  // When
  const sessions = rows(hosts).map((each) => [each.name, each.sessions.map((session) => session.id)]);

  // Then
  assert.deepEqual(sessions, [['Local machine', [1, 2]], ['build-box', [3]], ['gpu-01', []]]);
});

test("a host is offline while the app can't reach it, and while Claude can't work there", () => {
  // Given
  const cases: [HostStatus, boolean][] = [
    ['connected', true],
    ['connected', false],
    ['connecting', true],
    ['connecting', false],
    ['offline', true],
    ['offline', false],
  ];

  // When
  const statuses = cases.map(([status, canWork]) => rows([CONTAINER], status, canWork)[1]?.status);

  // Then
  assert.deepEqual(statuses, ['connected', 'offline', 'connecting', 'connecting', 'offline', 'offline']);
});

test("under a host's name is its kind, with what its name doesn't say of its address", () => {
  // Given
  const hosts: Host[] = [
    CONTAINER,
    { ...CONTAINER, reach: `claude@build-box:2200 ${KEY}` },
    { ...CONTAINER, name: 'Builder' },
    { id: 4, name: 'localhost', address: 'localhost', reach: 'localhost' },
    SSH_HOST,
    { ...SSH_HOST, linux: { user: 'dev', port: 2022 } },
  ];

  // When
  const where = rows(hosts).slice(1).map((each) => each.where);

  // Then
  const expected = ['Container', 'Container · build-box:2200', 'Container · build-box', 'Container', 'SSH host · dev@10.0.4.12', 'SSH host · dev@10.0.4.12:2022'];
  assert.deepEqual(where, expected);
});

test('the search finds a host by its name, its address or its projects', () => {
  // Given
  const listings = rows([CONTAINER, SSH_HOST]);

  // When
  const found = ['BUILD', '10.0.4', 'api', 'nothing'].map((query) => HostListings.matching(listings, query).map((each) => each.name));

  // Then
  assert.deepEqual(found, [['build-box'], ['gpu-01'], ['build-box'], []]);
});

test('the summary counts the hosts and what needs you', () => {
  // Given
  const listings = rows([CONTAINER, SSH_HOST], 'connected', false);

  // When
  const summary = HostListings.summary(listings);

  // Then
  assert.equal(summary, '3 hosts · 2 offline · 1 session needs your input');
});

test('with only the local machine, the summary says what adding a host is for', () => {
  // Given
  const listings = rows([]);

  // When
  const summary = HostListings.summary(listings);

  // Then
  assert.equal(summary, 'Claude runs on your local machine. Add a container or an SSH host to run it there too.');
});

test('a host on an older version than the latest has an update to it', () => {
  // Given
  const versions = { versionOf: (id: number) => (id === CONTAINER.id ? '1.6.3' : '1.6.7'), latest: '1.6.7' };

  // When
  const updates = HostListings.of({ hosts: [CONTAINER, SSH_HOST], projects: PROJECTS, tabs: TABS }, () => 'connected', () => true, versions).map((each) => each.update);

  // Then
  assert.deepEqual(updates, [undefined, '1.6.7', undefined]);
});

test('the summary counts the hosts with an update', () => {
  // Given
  const versions = { versionOf: () => '1.6.3', latest: '1.6.7' };
  const listings = HostListings.of({ hosts: [CONTAINER, SSH_HOST], projects: PROJECTS, tabs: [] }, () => 'connected', () => true, versions);

  // When
  const summary = HostListings.summary(listings);

  // Then
  assert.equal(summary, '3 hosts · 2 with an update available');
});
