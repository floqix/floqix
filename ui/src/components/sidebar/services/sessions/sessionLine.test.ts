// Tests for which of a project's sessions may run now (sessionLine.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from '../../../../lib/bridge.ts';
import { SessionLine } from './sessionLine.ts';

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
  return states.map((state, index) => ({ id: index + 1, title: `Tab ${index + 1}`, projectId: 1, ...state }));
}

// The IDs of the sessions of tabs whose turn has come.
function turnsIn(tabs: Tab[], limit: number | undefined) {
  const line = new SessionLine(tabs, limit);
  return tabs.filter((tab) => line.placeOf(tab)?.hasTurn).map((tab) => tab.id);
}

test('without a limit, a session goes on however many run', () => {
  // Given
  const tabs = tabsIn(IDLE, RUNNING, RUNNING, RUNNING);

  // When
  const hasTurn = new SessionLine(tabs, undefined).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, true);
});

test('a session goes on while fewer run than the limit', () => {
  // Given
  const tabs = tabsIn(IDLE, RUNNING);

  // When
  const hasTurn = new SessionLine(tabs, 2).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, true);
});

test('a session waits its turn while as many run as the limit', () => {
  // Given
  const tabs = tabsIn(IDLE, RUNNING, RUNNING);

  // When
  const hasTurn = new SessionLine(tabs, 2).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, false);
});

test("a session that's done, failed or waits on you doesn't count", () => {
  // Given
  const tabs = tabsIn(IDLE, IDLE, FAILED, ASKING);

  // When
  const hasTurn = new SessionLine(tabs, 1).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, true);
});

test('a session waits behind those in line, even with room for one more', () => {
  // Given
  const tabs = tabsIn(IDLE, waiting(100));

  // When
  const hasTurn = new SessionLine(tabs, 1).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, false);
});

test("a session you've answered goes ahead of those that wait with a message", () => {
  // Given
  const tabs = tabsIn(ASKING, waiting(100));

  // When
  const hasTurn = new SessionLine(tabs, 1).hasTurn(tabs[0], true);

  // Then
  assert.equal(hasTurn, true);
});

test("a session you've answered waits its turn while as many run as the limit", () => {
  // Given
  const tabs = tabsIn(ASKING, RUNNING);

  // When
  const hasTurn = new SessionLine(tabs, 1).hasTurn(tabs[0], true);

  // Then
  assert.equal(hasTurn, false);
});

test('a session that runs goes on with its next message while the project is at its limit', () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING, waiting(100));

  // When
  const hasTurn = new SessionLine(tabs, 2).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, true);
});

test('a session that runs waits before its next message while the project is past its limit', () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING);

  // When
  const hasTurn = new SessionLine(tabs, 1).hasTurn(tabs[0], false);

  // Then
  assert.equal(hasTurn, false);
});

test('the line goes by when each joined it, those you answered first', () => {
  // Given
  const tabs = tabsIn(waiting(300), waiting(100), RUNNING, waiting(400, true), waiting(200));

  // When
  const line = new SessionLine(tabs, 1);
  const places = tabs.map((tab) => line.placeOf(tab)?.place);

  // Then
  assert.deepEqual(places, [4, 2, undefined, 1, 3]);
});

test('sessions that joined the line at the same time are in it in the order they have in the sidebar', () => {
  // Given
  const tabs = tabsIn(waiting(100), waiting(100), RUNNING);

  // When
  const line = new SessionLine(tabs, 1);
  const places = tabs.map((tab) => line.placeOf(tab)?.place);

  // Then
  assert.deepEqual(places, [1, 2, undefined]);
});

test('a place that frees up is the turn of the next in line alone', () => {
  // Given
  const tabs = tabsIn(waiting(200), waiting(100), RUNNING);

  // When
  const turns = turnsIn(tabs, 2);

  // Then
  assert.deepEqual(turns, [2]);
});

test('a higher limit is the turn of as many in line as it has room for', () => {
  // Given
  const tabs = tabsIn(RUNNING, waiting(100), waiting(200), waiting(300));

  // When
  const turns = turnsIn(tabs, 3);

  // Then
  assert.deepEqual(turns, [2, 3]);
});

test('without a limit any more, it is the turn of every session in line', () => {
  // Given
  const tabs = tabsIn(RUNNING, waiting(100), waiting(200, true));

  // When
  const turns = turnsIn(tabs, undefined);

  // Then
  assert.deepEqual(turns, [2, 3]);
});

test("a session in line says its place, since when, the limit, and that its turn hasn't come", () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING, waiting(100), waiting(200));

  // When
  const place = new SessionLine(tabs, 2).placeOf(tabs[3]);

  // Then
  assert.deepEqual(place, { place: 2, since: 200, limit: 2, hasTurn: false });
});
