// Tests for where a chat goes back to when it's rolled back to before one of its
// exchanges (rollback.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage, ForkPoint } from '../../../../lib/bridge.ts';
import { Rollback } from './rollback.ts';

const SESSION = '098f1c0a-4483-4dca-9ac9-46470b514f0a';

// A message you sent, which started the run runId, or was steered into a run as steerId.
function sent(runId: string | undefined, steerId?: string): ChatMessage {
  return { role: 'user', text: 'Go on', at: 1, runId, steerId };
}

// Claude's reply, which can be forked at the entry at when there is one.
function reply(at?: string): ChatMessage {
  return { role: 'claude', text: 'OK', at: 2, workedMs: 1, answerId: `answer-${at}`, forkPoint: at ? point(at) : undefined };
}

function point(at: string): ForkPoint {
  return { sessionId: SESSION, at };
}

test("each exchange goes back to the end of the answer before it, and its files to its first message's checkpoint", () => {
  // Given
  const messages = [sent('run-1'), reply('end-1'), sent('run-2'), sent(undefined, 'steered'), reply('end-2')];

  // When
  const points = Rollback.points(messages);

  // Then
  assert.deepEqual([...points], [
    [1, { start: 0, resumeAt: null, messageId: 'run-1' }],
    [4, { start: 2, resumeAt: point('end-1'), messageId: 'run-2' }],
  ]);
});

test('a turn you stopped can be rolled back, and so can the exchange after it, from where it was stopped', () => {
  // Given
  const stopped: ChatMessage = { role: 'stopped', workedMs: 1, answerId: 'stopped', forkPoint: point('interrupted') };
  const messages = [sent('run-1'), stopped, sent('run-2'), reply('end-2')];

  // When
  const points = Rollback.points(messages);

  // Then
  assert.deepEqual([...points], [
    [1, { start: 0, resumeAt: null, messageId: 'run-1' }],
    [3, { start: 2, resumeAt: point('interrupted'), messageId: 'run-2' }],
  ]);
});

test('an error has no rollback of its own, but the exchange after it goes back to where it left the session', () => {
  // Given
  const failed: ChatMessage = { role: 'error', text: 'API Error', workedMs: 1, answerId: 'failed', forkPoint: point('failed-end') };
  const messages = [sent('run-1'), failed, sent('run-2'), reply('end-2')];

  // When
  const points = Rollback.points(messages);

  // Then
  assert.deepEqual([...points], [[3, { start: 2, resumeAt: point('failed-end'), messageId: 'run-2' }]]);
});

test('an exchange after an answer that says nothing of where the session went on has no rollback of its own', () => {
  // Given
  const note: ChatMessage = { role: 'error', text: 'The app was closed before Claude answered.', restored: true };
  // A reply from before forks, or to a slash command; a note from the app; an error from
  // a turn claude couldn't start.
  const answers = [reply(), note, { role: 'error', text: 'No folder', workedMs: 0, answerId: 'x' } satisfies ChatMessage];

  // When
  // Whether the exchange after each has a rollback.
  const rollbacks = answers.map((before) => Rollback.points([sent('run-1'), before, sent('run-2'), reply('end-2')]).has(3));

  // Then
  assert.deepEqual(rollbacks, [false, false, false]);
});

test('a turn Claude started by itself goes with the exchange before it', () => {
  // Given
  const messages = [sent('run-1'), reply('end-1'), reply('by-itself'), sent('run-3'), reply('end-3')];

  // When
  const points = Rollback.points(messages);

  // Then
  assert.deepEqual([...points], [
    [1, { start: 0, resumeAt: null, messageId: 'run-1' }],
    [4, { start: 3, resumeAt: point('by-itself'), messageId: 'run-3' }],
  ]);
});

test('an exchange whose message has no ID, as in a conversation saved before messages had them, has no rollback', () => {
  // Given
  const messages = [sent(undefined), reply('end-1')];

  // When
  const points = Rollback.points(messages);

  // Then
  assert.equal(points.size, 0);
});
