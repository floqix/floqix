// Tests for what a host's page says of each thing that's checked there (hostChecks.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Availabilities } from '../../../lib/availability/availabilities.ts';
import type { ApiCheckResult, DiskCheckResult, HealthCheckResult, HostHealth, MemoryCheckResult } from '../../../lib/bridge.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';
import { HostChecks } from './hostChecks.ts';
import type { HostCheck } from './interfaces/HostCheck.ts';
import type { HostListing } from './interfaces/HostListing.ts';
import { ClaudeGroup } from './check-group/claudeGroup.ts';
import { MachineGroup } from './check-group/machineGroup.ts';
import { ContainerKind } from './listing-kind/containerKind.ts';
import { LocalMachineKind } from './listing-kind/localMachineKind.ts';
import { SshHostKind } from './listing-kind/sshHostKind.ts';
import { ChecksUnsaid } from './unsaid-by-host-server/checksUnsaid.ts';
import { ResultsUnsaid } from './unsaid-by-host-server/resultsUnsaid.ts';

const GB = 1024 ** 3;
const MB = 1024 ** 2;
const KEY = 'ssh-ed25519 AAAA';
const ACCOUNT = 'you@example.com';
const CONTAINER: HostListing = {
  id: 1,
  host: { id: 1, name: 'build-box', address: 'build-box', reach: `claude@build-box:2222 ${KEY}` },
  name: 'build-box',
  kind: ContainerKind.KIND,
  where: 'Container',
  status: Availabilities.HEALTHY,
  said: { version: '1.6.7', updatesItself: false },
  projects: [],
  sessions: [],
};
const SSH_HOST: HostListing = {
  ...CONTAINER,
  id: 2,
  host: { id: 2, name: 'gpu-01', address: '10.0.4.12', reach: `floqix@10.0.4.12:2222 ${KEY}`, linux: { user: 'dev', port: 2222 } },
  name: 'gpu-01',
  kind: SshHostKind.KIND,
};
const LOCAL_MACHINE: HostListing = { id: 0, name: 'Local machine', kind: LocalMachineKind.KIND, where: 'Where Floqix runs', status: Availabilities.HEALTHY, projects: [], sessions: [] };

// What a host server's checks find where nothing is wrong.
const PASSED_DISK: DiskCheckResult = { check: 'disk', folder: '/home/claude', free: 38 * GB, total: 64 * GB };
const PASSED_MEMORY: MemoryCheckResult = { check: 'memory', available: 9.5 * GB, total: 16 * GB };
const PASSED_API: ApiCheckResult = { check: 'api', hostname: 'api.anthropic.com' };
const PASSED: HealthCheckResult[] = [{ check: 'process' }, PASSED_DISK, PASSED_MEMORY, { check: 'claude-code' }, { check: 'sign-in' }, PASSED_API];
const HEALTHY: HostHealth = { status: 'healthy', failed: [], results: PASSED, checkedAt: 1, checking: false, signInRefused: false };
const OFFLINE: HostHealth = { status: 'offline', failed: [], checking: false, signInRefused: false, whyOffline: 'ssh: connect to host build-box port 2222: Connection timed out' };
const SIGNED_IN = { step: 'signed-in', account: ACCOUNT } as const;

// How a host is where the checks found results in place of those of the same names, and nothing
// for those in unchecked.
function unhealthy(results: HealthCheckResult[], unchecked: string[] = []): HostHealth {
  const found = PASSED.filter(({ check }) => !unchecked.includes(check)).map((passed) => results.find(({ check }) => check === passed.check) ?? passed);
  return { ...HEALTHY, status: 'unhealthy', results: found };
}

// What was found of the check named name: its state, by name, and the same in words.
function found(checks: HostCheck[], name: string) {
  const { state, result } = checks.find((check) => check.name === name) ?? {};
  return [state?.text, result];
}

test('everything that is checked of a container is there, in three groups', () => {
  // Given
  const health = HEALTHY;

  // When
  const checks = HostChecks.of(CONTAINER, health, SIGNED_IN);

  // Then
  assert.deepEqual(checks.map(({ group, name, state, result }) => [group.name(), name, state.text, result]), [
    ['Floqix', 'Connection', 'found', 'Connected over SSH'],
    ['Floqix', 'Host server', 'found', 'Version 1.6.7, answering'],
    ['Claude', 'Claude Code', 'found', 'Installed'],
    ['Claude', 'Sign-in', 'found', 'Signed in as you@example.com'],
    ['Claude', 'Claude API', 'found', 'api.anthropic.com accepts connections'],
    ['Machine', 'Disk', 'found', '38 GB free of 64 GB'],
    ['Machine', 'Memory', 'found', '9.5 GB available of 16 GB'],
    ['Machine', 'Processes', 'found', 'New ones start and exit'],
  ]);
});

test('the local machine has no connection, nor its memory checked', () => {
  // Given
  const health: HostHealth = { ...HEALTHY, results: PASSED.filter(({ check }) => check !== 'memory') };

  // When
  const checks = HostChecks.of(LOCAL_MACHINE, health);

  // Then
  assert.deepEqual(checks.map(({ name, state, result }) => [name, state.text, result]), [
    ['Host server', 'found', 'Runs as part of Floqix'],
    ['Claude Code', 'found', 'Installed'],
    ['Sign-in', 'found', 'Signed in'],
    ['Claude API', 'found', 'api.anthropic.com accepts connections'],
    ['Disk', 'found', '38 GB free of 64 GB'],
    ['Processes', 'found', 'New ones start and exit'],
  ]);
});

test("while the app can't reach a host, its connection failed, for the reason ssh gave, and nothing else is checked", () => {
  // Given
  const listing: HostListing = { ...CONTAINER, status: Availabilities.OFFLINE };

  // When
  const [connection, ...others] = HostChecks.of(listing, OFFLINE, SIGNED_IN);

  // Then
  const { state, result, why, reconnects } = connection;
  assert.deepEqual([state.text, result, why, reconnects, new Set(others.map((check) => check.result))], ['failed', "Can't connect to build-box", OFFLINE.whyOffline, true, new Set(['Not checked'])]);
});

test('the container on the local machine is reached through Docker', () => {
  // Given
  const local: HostListing = { ...CONTAINER, host: { id: 1, name: 'localhost', address: 'localhost', reach: 'localhost' } };

  // When
  const connections = [HostChecks.of(local, HEALTHY), HostChecks.of({ ...local, status: Availabilities.OFFLINE }, OFFLINE)].map((checks) => found(checks, 'Connection'));

  // Then
  assert.deepEqual(connections, [['found', 'Connected through Docker'], ['failed', "Can't connect through Docker"]]);
});

test('an SSH host from before the app could set one up was never set up, which Reconnect does', () => {
  // Given
  const host = { id: 2, name: 'gpu-01', address: '10.0.4.12', linux: { user: 'dev', port: 22 } };
  const listing: HostListing = { ...SSH_HOST, host, status: Availabilities.OFFLINE };

  // When
  const [connection] = HostChecks.of(listing, undefined);

  // Then
  assert.deepEqual([connection.result, connection.reconnects], ['Never set up', true]);
});

test('while the app tries to reach a host because you asked, its connection is under way', () => {
  // Given
  const listing: HostListing = { ...CONTAINER, status: Availabilities.CONNECTING };

  // When
  const checks = HostChecks.of(listing, { ...OFFLINE, status: 'connecting', whyOffline: undefined });

  // Then
  assert.deepEqual([found(checks, 'Connection'), found(checks, 'Disk')], [['running', 'Connecting'], ['pending', 'Not checked']]);
});

test('until the first checks of a host the app has just reached have ended, they are under way', () => {
  // Given
  const listing: HostListing = { ...CONTAINER, status: Availabilities.CHECKING };
  const health: HostHealth = { status: 'connecting', failed: [], checking: true, signInRefused: false };

  // When
  const states = HostChecks.of(listing, health, SIGNED_IN).map(({ name, state }) => [name, state.text]);

  // Then
  const running = ['Claude Code', 'Sign-in', 'Claude API', 'Disk', 'Memory', 'Processes'].map((name) => [name, 'running']);
  assert.deepEqual(states, [['Connection', 'found'], ['Host server', 'found'], ...running]);
});

test('a host server from before the health checks leaves what it would have checked unchecked, but for what the app asks claude itself', () => {
  // Given
  const listing: HostListing = { ...CONTAINER, status: Availabilities.CONNECTED };
  const health: HostHealth = { status: 'unknown', failed: [], checking: false, signInRefused: false };

  // When
  const states = HostChecks.of(listing, health, SIGNED_IN).map(({ name, state }) => [name, state.text]);

  // Then
  assert.deepEqual(states, [
    ['Connection', 'found'],
    ['Host server', 'found'],
    ['Claude Code', 'found'],
    ['Sign-in', 'found'],
    ['Claude API', 'pending'],
    ['Disk', 'pending'],
    ['Memory', 'pending'],
    ['Processes', 'pending'],
  ]);
});

test('a host server that says only which checks fail has each passed or failed', () => {
  // Given
  const health: HostHealth = { ...HEALTHY, status: 'unhealthy', failed: ['disk', 'claude'], results: undefined };

  // When
  const checks = HostChecks.of(CONTAINER, health, SIGNED_IN);

  // Then
  const verdicts = ['Claude API', 'Disk', 'Memory'].map((name) => found(checks, name));
  assert.deepEqual(verdicts, [['failed', 'Failed'], ['failed', 'Failed'], ['found', 'Passed']]);
});

test("a host server that says only that something of Claude's fails says nothing of the Claude API while Claude is signed out", () => {
  // Given
  const health: HostHealth = { ...HEALTHY, status: 'unhealthy', failed: ['claude'], results: undefined };

  // When
  const checks = HostChecks.of(CONTAINER, health, { step: 'signed-out' });

  // Then
  assert.deepEqual([found(checks, 'Sign-in'), found(checks, 'Claude API')], [['failed', 'Signed out'], ['pending', 'Not checked']]);
});

test('without Claude Code, its sign-in is not checked, and one Reconnect puts both right', () => {
  // Given
  const health = unhealthy([{ check: 'claude-code', problem: 'not-installed', why: "Claude Code isn't installed" }], ['sign-in', 'api']);

  // When
  const checks = HostChecks.of(CONTAINER, { ...health, signInRefused: true }, SIGNED_IN);

  // Then
  const reconnected = checks.filter((check) => check.reconnects).map((check) => check.name);
  assert.deepEqual([found(checks, 'Claude Code'), found(checks, 'Sign-in'), reconnected], [['failed', 'Not installed'], ['pending', 'Not checked'], ['Claude Code']]);
});

test('a claude that says nothing is why its check failed, in the words of the host server', () => {
  // Given
  const health = unhealthy([{ check: 'claude-code', problem: 'not-working', why: "claude didn't say within 60 s whether it's signed in" }], ['sign-in', 'api']);

  // When
  const checks = HostChecks.of(CONTAINER, health, SIGNED_IN);

  // Then
  assert.deepEqual([found(checks, 'Claude Code'), found(checks, 'Sign-in')], [['failed', "Claude didn't say within 60 s whether it's signed in"], ['pending', 'Not checked']]);
});

test('what the checks of a host say nothing of is not checked, whatever the app last heard of it', () => {
  // Given
  const hanging: HostHealth = { ...HEALTHY, status: 'unhealthy', results: [{ check: 'process', problem: 'not-exiting', why: "a program didn't exit within 20 s" }] };

  // When
  const checks = HostChecks.of(CONTAINER, hanging, SIGNED_IN);

  // Then
  const unchecked = ['Claude Code', 'Sign-in', 'Claude API', 'Disk', 'Memory'];
  assert.deepEqual(checks.filter(({ state }) => state === SetupStepStates.PENDING).map(({ name }) => name), unchecked);
});

test("a sign-in that Anthropic refused in a chat failed, though claude there says it's signed in", () => {
  // Given
  const health: HostHealth = { ...HEALTHY, status: 'unhealthy', failed: ['claude'], signInRefused: true };

  // When
  const checks = HostChecks.of(CONTAINER, health, SIGNED_IN);

  // Then
  assert.deepEqual(found(checks, 'Sign-in'), ['failed', 'Refused by Anthropic']);
});

test('on the local machine, nothing that failed has Reconnect, which it has none of', () => {
  // Given
  const signedOut = unhealthy([{ check: 'sign-in', problem: 'signed-out', why: "claude isn't signed in" }], ['api', 'memory']);
  const missing = unhealthy([{ check: 'claude-code', problem: 'not-installed', why: "Claude Code isn't installed" }], ['sign-in', 'api', 'memory']);
  const refused: HostHealth = { ...HEALTHY, status: 'unhealthy', signInRefused: true };

  // When
  const checks = [signedOut, missing, refused].flatMap((health) => HostChecks.of(LOCAL_MACHINE, health)).filter((check) => check.state === SetupStepStates.FAILED);

  // Then
  assert.deepEqual(checks.map(({ result, reconnects }) => [result, reconnects]), [['Signed out', undefined], ['Not installed', undefined], ['Refused by Anthropic', undefined]]);
});

test("where Claude doesn't connect to Anthropic directly, the page says that's why it isn't checked", () => {
  // Given
  const health: HostHealth = { ...HEALTHY, results: PASSED.filter(({ check }) => check !== 'api') };

  // When
  const checks = HostChecks.of(CONTAINER, health, SIGNED_IN);

  // Then
  assert.deepEqual(found(checks, 'Claude API'), ['pending', "Not checked, as Claude doesn't connect to Anthropic directly"]);
});

test('a host with no way to the Claude API says why, and names what to look for in between', () => {
  // Given
  const apiResult: ApiCheckResult = { check: 'api', hostname: 'api.anthropic.com', problem: 'no-connection', why: "couldn't connect to api.anthropic.com: ENOTFOUND" };
  const health = unhealthy([apiResult]);

  // When
  const api = HostChecks.of(CONTAINER, health, SIGNED_IN).find((check) => check.name === 'Claude API');

  // Then
  const expected: HostCheck = {
    name: 'Claude API',
    group: ClaudeGroup.GROUP,
    state: SetupStepStates.FAILED,
    result: "Couldn't connect to api.anthropic.com: ENOTFOUND",
    help: 'Check its internet connection, and any firewall or proxy between it and api.anthropic.com.',
  };
  assert.deepEqual(api, expected);
});

test('a disk that is almost full says how much is left on it, and how much Claude needs', () => {
  // Given
  const diskResult: DiskCheckResult = { check: 'disk', folder: '/home/claude', free: 400 * MB, total: 64 * GB, problem: 'low-space', why: 'under 1024 MB is free in /home/claude' };
  const health = unhealthy([diskResult]);

  // When
  const disk = HostChecks.of(CONTAINER, health, SIGNED_IN).find((check) => check.name === 'Disk');

  // Then
  const expected: HostCheck = {
    name: 'Disk',
    group: MachineGroup.GROUP,
    state: SetupStepStates.FAILED,
    result: '400 MB free of 64 GB',
    room: { free: 400 * MB, total: 64 * GB },
    help: "Claude needs at least 1 GB free in /home/claude. Free some space on that disk: it's checked again every minute.",
  };
  assert.deepEqual(disk, expected);
});

test("a disk that can't be written to is why its check failed, in the words of the host server", () => {
  // Given
  const diskResult: DiskCheckResult = { check: 'disk', folder: '/home/claude', problem: 'not-working', why: "couldn't write a file in /home/claude: EROFS" };
  const health = unhealthy([diskResult]);

  // When
  const checks = HostChecks.of(CONTAINER, health, SIGNED_IN);

  // Then
  assert.deepEqual(found(checks, 'Disk'), ['failed', "Couldn't write a file in /home/claude: EROFS"]);
});

test('only a container can be given more memory', () => {
  // Given
  const memoryResult: MemoryCheckResult = { check: 'memory', available: 180 * MB, total: 16 * GB, problem: 'low-memory', why: 'under 256 MB of memory is left' };
  const health = unhealthy([memoryResult]);

  // When
  const helps = [CONTAINER, SSH_HOST].map((listing) => HostChecks.of(listing, health, SIGNED_IN).find((check) => check.name === 'Memory')?.help);

  // Then
  assert.deepEqual(helps, ['Claude needs at least 256 MB. Stop something that runs there, or give the container more memory.', 'Claude needs at least 256 MB. Stop something that runs there.']);
});

test('a check that a newer host server runs has a line of its own once it fails', () => {
  // Given
  // This app doesn't know the check, so its type has none of that name.
  const newer = [{ check: 'clock' }, { check: 'gpu', problem: 'gone', why: 'the GPU no longer answers' }] as unknown as HealthCheckResult[];
  const health: HostHealth = { ...HEALTHY, status: 'unhealthy', results: [...PASSED, ...newer] };

  // When
  const last = HostChecks.of(CONTAINER, health, SIGNED_IN).slice(8);

  // Then
  assert.deepEqual(last, [{ name: 'Gpu', group: MachineGroup.GROUP, state: SetupStepStates.FAILED, result: 'The GPU no longer answers' }]);
});

test('a host server says all of its checks, only which fail, or nothing of them, by its age, once it has answered', () => {
  // Given
  const healths: HostHealth[] = [
    HEALTHY,
    { ...HEALTHY, results: undefined },
    { status: 'unknown', failed: [], checking: false, signInRefused: false },
    { status: 'connecting', failed: [], checking: true, signInRefused: false },
    OFFLINE,
  ];

  // When
  const unsaid = [...healths.map((health) => HostChecks.unsaidBy(health)), HostChecks.unsaidBy()];

  // Then
  assert.deepEqual(unsaid, [undefined, new ResultsUnsaid(), new ChecksUnsaid(), undefined, undefined, undefined]);
});
