// Tests for which state a session is in (sessionStates.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SessionStates } from './sessionStates.ts';

test('what a session needs of you comes first, then what Claude is doing in it, then what came of it', () => {
  // Given
  const sessions = [
    { asking: true, working: true, failed: true, unseen: true },
    { waiting: { since: 1000, answered: true }, working: true, unseen: true },
    { working: true, failed: true, unseen: true },
    { failed: true, unseen: true },
    { unseen: true },
    {},
  ];

  // When
  const states = sessions.map(SessionStates.of);

  // Then
  assert.deepEqual(states, [SessionStates.ASKING, SessionStates.WAITING, SessionStates.WORKING, SessionStates.FAILED, SessionStates.UNREAD, SessionStates.READ]);
});

test('a session whose command or subagent works on in the background is at work, unless it stopped on an error', () => {
  // Given
  const sessions = [
    { hasBackgroundWork: true, unseen: true },
    { hasBackgroundWork: true, failed: true, unseen: true },
  ];

  // When
  const states = sessions.map(SessionStates.of);

  // Then
  assert.deepEqual(states, [SessionStates.WORKING, SessionStates.FAILED]);
});

test("a session that stopped on an error is still failed once you've opened it", () => {
  // Given
  const session = { failed: true, unseen: false };

  // When
  const state = SessionStates.of(session);

  // Then
  assert.equal(state, SessionStates.FAILED);
});
