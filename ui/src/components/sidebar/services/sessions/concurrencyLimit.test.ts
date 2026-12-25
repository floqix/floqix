// Tests for which of a project's sessions may run now (concurrencyLimit.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from '../../../../lib/bridge.ts';
import { ConcurrencyLimit } from './concurrencyLimit.ts';

const IDLE: Partial<Tab> = {};
const RUNNING: Partial<Tab> = { working: true };
const ASKING: Partial<Tab> = { working: true, asking: true };
const FAILED: Partial<Tab> = { failed: true, unseen: true };

// A session in line since a time, with a message, or with your answer.
function waiting(since: number, answered = false): Partial<Tab> {
  return { working: answered, waiting: { since, answered } };
}

// The sessions of a project, one for each state.
function tabsIn(...states: Partial<Tab>[]): Tab[] {
  return states.map((state, index) => ({ id: index + 1, title: `Session ${index + 1}`, projectId: 1, ...state }));
}

// The IDs of the sessions of tabs that wait in line and may run now.
function nextIn(tabs: Tab[], limit: number | undefined) {
  const concurrency = new ConcurrencyLimit(tabs, limit);
  return tabs.filter((tab) => concurrency.positionOf(tab)?.mayRun).map((tab) => tab.id);
}

test('without a limit, a session may run however many do', () => {
  // Given
  const tabs = tabsIn(IDLE, RUNNING, RUNNING, RUNNING);

  // When
  const mayRun = new ConcurrencyLimit(tabs, undefined).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, true);
});

test('a session may run while fewer do than the limit', () => {
  // Given
  const tabs = tabsIn(IDLE, RUNNING);

  // When
  const mayRun = new ConcurrencyLimit(tabs, 2).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, true);
});

test('a session waits its turn while as many run as the limit', () => {
  // Given
  const tabs = tabsIn(IDLE, RUNNING, RUNNING);

  // When
  const mayRun = new ConcurrencyLimit(tabs, 2).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, false);
});

test("a session that's done, failed or waits on you doesn't count", () => {
  // Given
  const tabs = tabsIn(IDLE, IDLE, FAILED, ASKING);

  // When
  const mayRun = new ConcurrencyLimit(tabs, 1).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, true);
});

test('a session waits behind those in line, even with room for one more', () => {
  // Given
  const tabs = tabsIn(IDLE, waiting(100));

  // When
  const mayRun = new ConcurrencyLimit(tabs, 1).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, false);
});

test("a session you've answered goes ahead of those that wait with a message", () => {
  // Given
  const tabs = tabsIn(ASKING, waiting(100));

  // When
  const mayRun = new ConcurrencyLimit(tabs, 1).mayRun(tabs[0], true);

  // Then
  assert.equal(mayRun, true);
});

test("a session you've answered waits its turn while as many run as the limit", () => {
  // Given
  const tabs = tabsIn(ASKING, RUNNING);

  // When
  const mayRun = new ConcurrencyLimit(tabs, 1).mayRun(tabs[0], true);

  // Then
  assert.equal(mayRun, false);
});

test('a session that runs goes on with its next message while the project is at its limit', () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING, waiting(100));

  // When
  const mayRun = new ConcurrencyLimit(tabs, 2).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, true);
});

test('a session that runs waits before its next message while the project is past its limit', () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING);

  // When
  const mayRun = new ConcurrencyLimit(tabs, 1).mayRun(tabs[0], false);

  // Then
  assert.equal(mayRun, false);
});

test('the line goes by when each session joined it, those you answered first', () => {
  // Given
  const tabs = tabsIn(waiting(300), waiting(100), RUNNING, waiting(400, true), waiting(200));

  // When
  const concurrency = new ConcurrencyLimit(tabs, 1);
  const positions = tabs.map((tab) => concurrency.positionOf(tab)?.position);

  // Then
  assert.deepEqual(positions, [4, 2, undefined, 1, 3]);
});

test('sessions that joined the line at the same time are in it in the order they have in the sidebar', () => {
  // Given
  const tabs = tabsIn(waiting(100), waiting(100), RUNNING);

  // When
  const concurrency = new ConcurrencyLimit(tabs, 1);
  const positions = tabs.map((tab) => concurrency.positionOf(tab)?.position);

  // Then
  assert.deepEqual(positions, [1, 2, undefined]);
});

test('room for one more lets only the next in line run', () => {
  // Given
  const tabs = tabsIn(waiting(200), waiting(100), RUNNING);

  // When
  const next = nextIn(tabs, 2);

  // Then
  assert.deepEqual(next, [2]);
});

test('a higher limit lets as many in line run as it has room for', () => {
  // Given
  const tabs = tabsIn(RUNNING, waiting(100), waiting(200), waiting(300));

  // When
  const next = nextIn(tabs, 3);

  // Then
  assert.deepEqual(next, [2, 3]);
});

test('once a project has no limit any more, every session in line may run', () => {
  // Given
  const tabs = tabsIn(RUNNING, waiting(100), waiting(200, true));

  // When
  const next = nextIn(tabs, undefined);

  // Then
  assert.deepEqual(next, [2, 3]);
});

test('a session in line has its position, when it joined, what it waits with, the limit, and whether it may run', () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING, waiting(100), waiting(200));

  // When
  const position = new ConcurrencyLimit(tabs, 2).positionOf(tabs[3]);

  // Then
  assert.deepEqual(position, { position: 2, since: 200, answered: false, limit: 2, mayRun: false });
});

test("a project on a host has the limit it's set to", () => {
  // Given
  const project = { hostId: 1, maxConcurrentSessions: 2 };

  // When
  const limit = ConcurrencyLimit.limitOf(project);

  // Then
  assert.equal(limit, 2);
});

test('a project on the local machine has no limit, even with one saved', () => {
  // Given
  const project = { maxConcurrentSessions: 2 };

  // When
  const limit = ConcurrencyLimit.limitOf(project);

  // Then
  assert.equal(limit, undefined);
});
