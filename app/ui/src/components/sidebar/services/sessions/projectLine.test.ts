// Tests for where each session that waits its turn is in its project's line
// (projectLine.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from '../../../../lib/bridge.ts';
import { ProjectLine } from './projectLine.ts';

const RUNNING: Partial<Tab> = { working: true };

// A session in line since a time, with a message, or with your answer.
function waiting(since: number, answered = false): Partial<Tab> {
  return { working: answered, waiting: { since, answered } };
}

// The sessions of a project, one for each state.
function tabsIn(...states: Partial<Tab>[]): Tab[] {
  return states.map((state, index) => ({ id: index + 1, title: `Session ${index + 1}`, projectId: 1, ...state }));
}

test('the line goes by when each session joined it, those you answered first', () => {
  // Given
  const tabs = tabsIn(waiting(300), waiting(100), RUNNING, waiting(400, true), waiting(200));

  // When
  const line = new ProjectLine(tabs, 1);
  const positions = tabs.map((tab) => line.positionOf(tab)?.position);

  // Then
  assert.deepEqual(positions, [4, 2, undefined, 1, 3]);
});

test('sessions that joined the line at the same time are in it in the order they have in the sidebar', () => {
  // Given
  const tabs = tabsIn(waiting(100), waiting(100), RUNNING);

  // When
  const line = new ProjectLine(tabs, 1);
  const positions = tabs.map((tab) => line.positionOf(tab)?.position);

  // Then
  assert.deepEqual(positions, [1, 2, undefined]);
});

test('a session in line has its position, when it joined, what it waits with, and the limit', () => {
  // Given
  const tabs = tabsIn(RUNNING, RUNNING, waiting(100), waiting(200));

  // When
  const position = new ProjectLine(tabs, 2).positionOf(tabs[3]);

  // Then
  assert.deepEqual(position, { position: 2, since: 200, answered: false, limit: 2 });
});
