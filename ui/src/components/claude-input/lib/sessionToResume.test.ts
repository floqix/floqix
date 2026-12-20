// Tests for which of claude's sessions a chat's next message goes on in
// (sessionToResume.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Answer, ForkPoint } from '../../../lib/bridge.ts';
import { SessionToResume } from './sessionToResume.ts';

const SESSION = '5d0c4bb3-6a9e-4c1e-9f57-2f1f6c0a7e21';
const FORKED = '0b9a2f3e-7d41-4c55-8b0e-93c6d2a1f4b8';

// Where the session FORKED was at the entry at, as a fork or a rollback starts from it.
function point(at: string): ForkPoint {
  return { sessionId: FORKED, at };
}

// An answer that names the session sessionId, with a reply, or what went wrong (error).
function answer(sessionId: string | undefined, error?: string): Answer {
  const base = { id: 'answer-1', startedAt: 1, at: 2, final: true, sessionId };
  return error === undefined ? { ...base, reply: 'Done.' } : { ...base, error };
}

test("a new chat's first message starts a new conversation", () => {
  // Given
  const session = new SessionToResume(undefined);

  // When
  const asked = session.forAsk();

  // Then
  assert.deepEqual(asked, { sessionId: null, forkFrom: null });
});

test('the next message goes on in the session the last answer named', () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: null });

  // When
  session.took(answer(SESSION));

  // Then
  assert.deepEqual(session.forAsk(), { sessionId: SESSION, forkFrom: null });
});

test("a fork's first message starts its session from where it was forked", () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: null, forkFrom: point('end-1') });

  // When
  const asked = session.forAsk();

  // Then
  assert.deepEqual(asked, { sessionId: null, forkFrom: point('end-1') });
});

test('an error in a fork that has no session yet leaves its next message to fork again', () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: null, forkFrom: point('end-1') });

  // When
  session.took(answer(SESSION, 'No conversation found'));

  // Then
  assert.deepEqual(session.forAsk(), { sessionId: null, forkFrom: point('end-1') });
});

test("a fork's first answer gives it a session of its own, which it's saved with", () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: null, forkFrom: point('end-1') });

  // When
  session.took(answer(SESSION));

  // Then
  assert.deepEqual(session.saved(), { sessionId: SESSION, forkFrom: undefined });
});

test('after a rollback, the next message goes on from the end of the answer before it', () => {
  // Given
  const session = new SessionToResume({ messages: [], sessionId: SESSION });

  // When
  session.rolledBack(point('end-2'));

  // Then
  assert.deepEqual(session.forAsk(), { sessionId: null, forkFrom: point('end-2') });
});

test("a rollback puts the files back from the chat's own session, or else the one it starts from", () => {
  // Given
  const chats = [
    new SessionToResume({ messages: [], sessionId: SESSION }),
    new SessionToResume({ messages: [], sessionId: null, forkFrom: point('end-1') }),
    new SessionToResume(undefined),
  ];

  // When
  const sessions = chats.map((chat) => chat.latest());

  // Then
  assert.deepEqual(sessions, [SESSION, FORKED, null]);
});
