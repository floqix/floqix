import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { ProcessEventLostEvent } from '../bus-events/processEventLostEvent.ts';
import { EventBus } from '../event-bus/eventBus.ts';
import { MockHealthChecks } from './health-checks/mockHealthChecks.ts';
import { HostHealth } from './hostHealth.ts';
import type { ApiCheckResult } from '../protocol/interfaces/ApiCheckResult.ts';
import type { HealthCheckResult } from '../protocol/interfaces/HealthCheckResult.ts';

const SECOND = 1000;
const MINUTE = 60 * SECOND;

const FULL_DISK: HealthCheckResult = { check: 'disk', problem: 'low-space', why: 'under 1024 MB is free in /home/claude' };
const SIGNED_OUT: HealthCheckResult = { check: 'sign-in', problem: 'signed-out', why: "claude isn't signed in" };

// Resolves once what has been started, and needs no more time to pass, has finished.
function settled() {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

// Lets ms pass in the test t, and what that starts finish. No more than one round starts
// meanwhile, as the next is set only once that has finished.
async function pass(t: TestContext, ms: number) {
  t.mock.timers.tick(ms);
  await settled();
}

// Publishes on eventBus that an event of a process is lost, and resolves once what that starts
// has finished, which it does after the bus has handed the event over.
async function loseEvent(eventBus: EventBus) {
  eventBus.publish(new ProcessEventLostEvent('chat'));
  await settled();
  await settled();
}

// A host's health, checked by checks, a mock, with the event bus it hears of what goes wrong on,
// and what it logs. The time passes only as the test t has it.
function newHealth(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: Date.UTC(2026, 11, 26) });
  const checks = new MockHealthChecks();
  const eventBus = new EventBus();
  const logged: string[] = [];
  return { checks, eventBus, logged, health: new HostHealth(checks, eventBus, (message) => logged.push(message)) };
}

// The same, once app has asked and the first round has passed.
async function healthy(t: TestContext) {
  const made = newHealth(t);
  const app = {};
  made.health.report(app);
  await settled();
  return { ...made, app };
}

// The same, whose disk then turned out to be full as app asked it to check now.
async function unhealthy(t: TestContext) {
  const made = await healthy(t);
  made.checks.found = [FULL_DISK];
  await made.health.checkNow(made.app);
  return made;
}

test('has nothing to say until the checks have run', (t) => {
  // Given
  const { health } = newHealth(t);

  // When
  const report = health.report({});

  // Then
  assert.equal(report, undefined);
});

test('says what the checks found', async (t) => {
  // Given
  const { health, checks } = newHealth(t);
  const app = {};
  checks.found = [{ check: 'process' }, FULL_DISK, { check: 'claude-code' }, SIGNED_OUT];
  await health.checkNow(app);

  // When
  const report = health.report(app);

  // Then
  assert.deepEqual(report, { failed: ['disk', 'claude'], secondsAgo: 0, results: [{ check: 'process' }, FULL_DISK, { check: 'claude-code' }, SIGNED_OUT] });
});

test('names what fails as every app knows it, each once', async (t) => {
  // Given
  const { health, checks } = newHealth(t);
  const offline: ApiCheckResult = { check: 'api', hostname: 'api.anthropic.com', problem: 'no-connection', why: "couldn't connect to api.anthropic.com: ENOTFOUND" };
  checks.found = [
    { check: 'claude-code', problem: 'not-installed', why: "Claude Code isn't installed" },
    SIGNED_OUT,
    offline,
    { check: 'process', problem: 'not-exiting', why: "a program didn't exit within 20 s" },
  ];

  // When
  const report = await health.checkNow({});

  // Then
  assert.deepEqual(report?.failed, ['claude', 'process']);
});

test('says how long ago the checks ran', async (t) => {
  // Given
  const { health, app } = await healthy(t);
  await pass(t, 90 * SECOND);

  // When
  const report = health.report(app);

  // Then
  assert.deepEqual(report, { failed: [], secondsAgo: 90, results: [] });
});

test('runs no checks until it’s asked', async (t) => {
  // Given
  const { checks } = newHealth(t);

  // When
  await pass(t, 10 * MINUTE);

  // Then
  assert.equal(checks.runs(), 0);
});

test('runs the checks every 5 minutes', async (t) => {
  // Given
  const { checks } = await healthy(t);

  // When
  await pass(t, 5 * MINUTE - 1);
  const before = checks.runs();
  await pass(t, 1);

  // Then
  assert.deepEqual([before, checks.runs()], [1, 2]);
});

test('runs no more of them for being asked often', async (t) => {
  // Given
  const { health, checks, app } = await healthy(t);

  // When
  for (const wait of [30 * SECOND, 30 * SECOND, 30 * SECOND, 30 * SECOND]) {
    await pass(t, wait);
    health.report(app);
  }

  // Then
  assert.equal(checks.runs(), 1);
});

test('counts a failure after three rounds in a row, 5 seconds apart', async (t) => {
  // Given
  const { health, checks, app } = await healthy(t);
  checks.found = [FULL_DISK];
  const failed: string[][] = [];

  // When
  for (const wait of [5 * MINUTE, 5 * SECOND, 5 * SECOND]) {
    await pass(t, wait);
    failed.push(health.report(app)?.failed ?? []);
  }

  // Then
  assert.deepEqual(failed, [[], [], ['disk']]);
});

test('counts from the start again once a round has passed', async (t) => {
  // Given
  const { health, checks, app } = await healthy(t);
  const rounds = [[FULL_DISK], [FULL_DISK], [], [FULL_DISK], [FULL_DISK]];

  // When
  for (const [at, found] of rounds.entries()) {
    checks.found = found;
    // The first comes 5 minutes after the one before, and so does the one after the third, which passes.
    await pass(t, at === 0 || at === 3 ? 5 * MINUTE : 5 * SECOND);
  }

  // Then
  assert.deepEqual(health.report(app)?.failed, []);
});

test('counts a failure at once when it’s to check now', async (t) => {
  // Given
  const { health, checks, app } = await healthy(t);
  checks.found = [SIGNED_OUT];

  // When
  const report = await health.checkNow(app);

  // Then
  assert.deepEqual(report, { failed: ['claude'], secondsAgo: 0, results: [SIGNED_OUT] });
});

test('runs the checks once a minute while the host is unhealthy', async (t) => {
  // Given
  const { checks } = await unhealthy(t);
  const before = checks.runs();

  // When
  for (const wait of [MINUTE, MINUTE, MINUTE]) await pass(t, wait);

  // Then
  assert.equal(checks.runs() - before, 3);
});

test('is healthy again as soon as a round passes', async (t) => {
  // Given
  const { health, checks, app } = await unhealthy(t);
  checks.found = [{ check: 'disk' }];

  // When
  await pass(t, MINUTE);

  // Then
  assert.deepEqual(health.report(app), { failed: [], secondsAgo: 0, results: [{ check: 'disk' }] });
});

test('says at once when an unhealthy host fails another check', async (t) => {
  // Given
  const { health, checks, app } = await unhealthy(t);
  checks.found = [SIGNED_OUT];

  // When
  await pass(t, MINUTE);

  // Then
  assert.deepEqual(health.report(app), { failed: ['claude'], secondsAgo: 0, results: [SIGNED_OUT] });
});

test('waits for a round that starts after it’s to check now', async (t) => {
  // Given
  const { health, checks } = newHealth(t);
  const app = {};
  // A round that has found claude signed out, and still runs as the user signs in.
  const { promise, resolve } = Promise.withResolvers<void>();
  checks.found = [SIGNED_OUT];
  checks.finish = promise;
  health.report(app);
  checks.found = [];
  checks.finish = Promise.resolve();

  // When
  const checking = health.checkNow(app);
  resolve();
  const report = await checking;

  // Then
  assert.deepEqual(report, { failed: [], secondsAgo: 0, results: [] });
});

test('runs one round for all who have it check now while another runs', async (t) => {
  // Given
  const { health, checks } = newHealth(t);
  const app = {};
  const { promise, resolve } = Promise.withResolvers<void>();
  checks.finish = promise;
  health.report(app);

  // When
  const checking = Promise.all([health.checkNow(app), health.checkNow({})]);
  resolve();
  await checking;

  // Then
  assert.equal(checks.runs(), 2);
});

test('stops the checks once all who asked have left', async (t) => {
  // Given
  const { health, checks, app } = await healthy(t);

  // When
  health.leave(app);
  await pass(t, 10 * MINUTE);

  // Then
  assert.equal(checks.runs(), 1);
});

test('starts no round after one that all left during', async (t) => {
  // Given
  const { health, checks } = newHealth(t);
  const app = {};
  const { promise, resolve } = Promise.withResolvers<void>();
  checks.finish = promise;
  health.report(app);

  // When
  health.leave(app);
  resolve();
  await settled();
  await pass(t, 10 * MINUTE);

  // Then
  assert.equal(checks.runs(), 1);
});

test('goes on with the checks while one who asked is there', async (t) => {
  // Given
  const { health, checks, app } = await healthy(t);
  health.report({});

  // When
  health.leave(app);
  await pass(t, 5 * MINUTE);

  // Then
  assert.equal(checks.runs(), 2);
});

test('forgets what it found once all who asked have left', async (t) => {
  // Given
  const { health, app } = await unhealthy(t);
  health.leave(app);

  // When
  const report = health.report({});

  // Then
  assert.equal(report, undefined);
});

test('checks again when an event of a process is lost, which no app can see', async (t) => {
  // Given
  const { health, checks, eventBus, app } = await healthy(t);
  checks.found = [FULL_DISK];

  // When
  await loseEvent(eventBus);

  // Then
  assert.deepEqual(health.report(app)?.failed, ['disk']);
});

test('does so once a minute at most', async (t) => {
  // Given
  const { checks, eventBus } = await healthy(t);
  const runs: number[] = [];

  // When
  for (const wait of [0, 0, 59 * SECOND, SECOND]) {
    await pass(t, wait);
    await loseEvent(eventBus);
    runs.push(checks.runs());
  }

  // Then
  assert.deepEqual(runs, [2, 2, 2, 3]);
});

test('doesn’t while no one asks', async (t) => {
  // Given
  const { checks, eventBus } = newHealth(t);

  // When
  await loseEvent(eventBus);

  // Then
  assert.equal(checks.runs(), 0);
});

test('has the claude that the app gives checked, in each round', async (t) => {
  // Given
  const { health, checks } = newHealth(t);
  const claude = { program: 'claude', env: {} };
  health.report({}, claude);
  await settled();

  // When
  await pass(t, 5 * MINUTE);

  // Then
  assert.deepEqual(checks.claudes, [{ claude }, { claude }]);
});

test('logs what fails once, with why, and that all is well again', async (t) => {
  // Given
  const { checks, logged } = await unhealthy(t);

  // When
  await pass(t, MINUTE);
  checks.found = [FULL_DISK, SIGNED_OUT];
  await pass(t, MINUTE);
  checks.found = [];
  await pass(t, MINUTE);

  // Then
  const expected = [
    'the health check disk failed: under 1024 MB is free in /home/claude',
    "the health check sign-in failed: claude isn't signed in",
    'every health check passes again',
  ];
  assert.deepEqual(logged, expected);
});
