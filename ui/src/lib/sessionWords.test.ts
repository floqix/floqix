// Tests for how the app says what Claude is doing in a session
// (sessionWords.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Tab } from './bridge.ts';
import { SessionWords } from './sessionWords.ts';

const MINUTE = 60_000;

// A session that you've sent a message in, with what's given; with nothing new in it
// otherwise.
function session(fields: Partial<Tab> = {}): Tab {
  return { id: 1, title: 'Water the new beds', projectId: 1, lastMessageAt: 1000, ...fields };
}

test('a session says in words what its indicator shows', () => {
  // Given
  const sessions = [
    session({ asking: true, working: true }),
    session({ waiting: { since: 1000, answered: false } }),
    session({ working: true }),
    session({ failed: true }),
    session({ unseen: true }),
    session(),
  ];

  // When
  const words = sessions.map(SessionWords.of);

  // Then
  assert.deepEqual(words, ['Needs your input', 'Waiting its turn', 'Working', 'Stopped on an error', 'Unread answer', 'Nothing new']);
});

test('all it may say of a session is each of those, and that it has not started', () => {
  // Given
  const words = ['Needs your input', 'Waiting its turn', 'Working', 'Stopped on an error', 'Unread answer', 'Nothing new', 'Not started yet'];

  // When
  const all = SessionWords.all();

  // Then
  assert.deepEqual(all, words);
});

test("a session that Claude hasn't been sent anything in hasn't started", () => {
  // Given
  const offline = session({ lastMessageAt: undefined });

  // When
  const words = SessionWords.of(offline);

  // Then
  assert.equal(words, 'Not started yet');
});

test('a session at work says for how long, once that comes to a minute', () => {
  // Given
  const working = session({ working: true });
  const ages = [0, MINUTE - 1, 4 * MINUTE, 90 * MINUTE];

  // When
  const words = ages.map((age) => SessionWords.withTime(working, age));

  // Then
  assert.deepEqual(words, ['Just started', 'Just started', 'Working for 4m', 'Working for 1h']);
});

test("a session that isn't at work, or waits on you as it is, says nothing of how long", () => {
  // Given
  const sessions = [session({ asking: true, working: true }), session({ unseen: true })];

  // When
  const words = sessions.map((each) => SessionWords.withTime(each, 4 * MINUTE));

  // Then
  assert.deepEqual(words, ['Needs your input', 'Unread answer']);
});
