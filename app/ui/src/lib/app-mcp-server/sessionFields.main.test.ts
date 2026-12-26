// Tests for how a session reads to Claude (sessionFields.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from '../bridge.ts';
import { SessionFields } from './sessionFields.main.ts';

// A session whose ID is id, in no project, with what a test gives it (session).
function session(id: number, session: Partial<Tab> = {}): Tab {
  return { id, title: `Session ${id}`, projectId: null, ...session };
}

test('a session goes by its ID and its title', () => {
  // Given
  const watering = session(12, { title: 'Water the new beds' });

  // When
  const words = SessionFields.idAndTitle(watering);

  // Then
  assert.equal(words, 'S-12: Water the new beds');
});

test('its state is in the words the app shows, but of the user rather than of you', () => {
  // Given
  const sessions = [session(1, { asking: true }), session(2, { working: true }), session(3, { unseen: true, lastMessageAt: 1 }), session(4)];

  // When
  const states = sessions.map((each) => SessionFields.state(each));

  // Then
  assert.deepEqual(states, ["Needs the user's input", 'Working', 'Unread answer', 'Not started yet']);
});

test("on a host the app can't reach, only what Claude is doing may have changed since", () => {
  // Given
  const sessions = [session(1, { asking: true }), session(2, { working: true }), session(3, { lastMessageAt: 1 })];

  // When
  const states = sessions.map((each) => SessionFields.state(each, true));

  // Then
  assert.deepEqual(states, ["Needs the user's input", 'Working when last connected', 'Nothing new']);
});

test('the ID that Claude gives finds the session, in capitals or not, and anything else finds none', () => {
  // Given
  const given = ['S-12', 's-3', '12', 'T-12', 'S-', 'S-1x'];

  // When
  const ids = given.map(SessionFields.idOf);

  // Then
  assert.deepEqual(ids, [12, 3, undefined, undefined, undefined, undefined]);
});

test('every state a session may be in is among those Claude can ask for', () => {
  // Given
  const sessions = [
    session(1, { asking: true }),
    session(2, { waiting: { since: 0, answered: false } }),
    session(3, { working: true }),
    session(4, { failed: true }),
    session(5, { unseen: true }),
    session(6, { lastMessageAt: 1 }),
    session(7),
  ];

  // When
  const states = sessions.map((each) => SessionFields.state(each));

  // Then
  assert.deepEqual(states, SessionFields.states());
});

test('its last message is yours or the one Claude answered with, whichever came later', () => {
  // Given
  const sessions = [
    session(1, { lastMessageAt: 10, answeredAt: 20 }),
    session(2, { lastMessageAt: 30, answeredAt: 20 }),
    session(3, { lastMessageAt: 10 }),
    session(4, { answeredAt: 20 }),
    session(5),
  ];

  // When
  const times = sessions.map(SessionFields.lastMessageAt);

  // Then
  assert.deepEqual(times, [20, 30, 10, 20, undefined]);
});

test('the most recently active come first: those that are not done, in the order they were in, then the rest by their last message', () => {
  // Given
  const sessions = [
    session(1, { lastMessageAt: 10 }),
    session(2, { lastMessageAt: 5, working: true }),
    session(3),
    session(4, { lastMessageAt: 30, unseen: true }),
    session(5, { lastMessageAt: 40, answeredAt: 50 }),
    session(6, { lastMessageAt: 1, asking: true }),
  ];

  // When
  const sorted = SessionFields.byActivity(sessions);

  // Then
  assert.deepEqual(
    sorted.map(({ id }) => id),
    [2, 6, 5, 4, 1, 3],
  );
});
