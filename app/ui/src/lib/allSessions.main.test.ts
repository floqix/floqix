// Tests for every session the app has, as its own MCP server tells Claude of them
// (allSessions.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AllSessions } from './allSessions.main.ts';
import { MockSavedTabs } from '../services/session-store/mockSavedTabs.main.ts';
import { SessionStates } from './session-state/sessionStates.ts';

test('each session says what Claude is doing in it now, which the app saves nowhere', () => {
  // Given
  const saved = new MockSavedTabs();
  const all = saved.allSessions();
  saved.working = [MockSavedTabs.ON_TASK];
  saved.asking = [MockSavedTabs.ON_TASK];

  // When
  const doing = all.all().map(({ id, working, asking }) => ({ id, working, asking }));

  // Then
  assert.deepEqual(doing, [
    { id: MockSavedTabs.ON_NO_TASK, working: false, asking: false },
    { id: MockSavedTabs.ON_TASK, working: true, asking: true },
  ]);
});

test('a session with work in the background is at work, but for one that stopped on an error', () => {
  // Given
  const saved = new MockSavedTabs();
  saved.addSession({ id: 4, title: 'Stopped on an error', failed: true });
  saved.withBackgroundWork = [MockSavedTabs.ON_TASK, 4];

  // When
  const states = saved.allSessions().all().map(SessionStates.of);

  // Then
  assert.deepEqual(states, [SessionStates.READ, SessionStates.WORKING, SessionStates.FAILED]);
});

test('a session that waits its turn with your answer waits on you no more', () => {
  // Given
  const saved = new MockSavedTabs();
  saved.addSession({ id: 4, title: 'Answered', waiting: { since: 0, answered: true } });
  saved.addSession({ id: 5, title: 'Not answered', waiting: { since: 0, answered: false } });
  saved.asking = [4, 5];

  // When
  const asking = saved.allSessions().all().filter((session) => session.asking);

  // Then
  assert.deepEqual(
    asking.map((session) => session.title),
    ['Not answered'],
  );
});

test('before the page has saved anything, there are no sessions, projects, hosts or tasks', () => {
  // Given
  const all = new AllSessions(
    () => undefined,
    () => ({ working: false, asking: false }),
    () => undefined,
    () => ({ messages: [] }),
  );

  // When
  const kept = [all.all(), all.projects(), all.hosts(), all.tasks()];

  // Then
  assert.deepEqual(kept, [[], [], [], []]);
});
