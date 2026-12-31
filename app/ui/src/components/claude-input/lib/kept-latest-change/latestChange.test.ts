// Tests for which change the side panel's Changes tab shows (latestChange.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PermissionAnswer, PermissionRequest } from '../../../../lib/bridge.ts';
import type { AskedChange } from '../../../../lib/interfaces/AskedChange.ts';
import type { ProposedChange } from '../../../../lib/interfaces/ProposedChange.ts';
import { GivenAnswers } from '../givenAnswers.ts';
import { LatestChange } from './latestChange.ts';

// A change of one line in the file path.
function changeTo(path: string): ProposedChange {
  return { path, action: 'edit', patch: '@@ -1 +1 @@\n-two\n+2', truncated: false, lineCount: 2, additions: 1, deletions: 1, compared: true };
}

// Claude's requests to change two files, one to run a command, and a question it asks.
const NOTES: PermissionRequest = { id: 'ask-notes', tool: 'Edit', question: 'Do you want to make this edit to notes.txt?', change: changeTo('notes.txt') };
const GUIDE: PermissionRequest = { id: 'ask-guide', tool: 'Edit', question: 'Do you want to make this edit to guide.md?', change: changeTo('guide.md') };
const BUILD: PermissionRequest = { id: 'ask-build', tool: 'Bash', question: 'Do you want to run this command?', subject: 'npm run build' };
const QUESTION: PermissionRequest = { id: 'ask-question', tool: 'AskUserQuestion', question: 'Which bed first?', questions: [] };

// The change to notes.txt as the tab has it, in the state given.
function notes(state: AskedChange['state']): AskedChange {
  return { id: NOTES.id, change: changeTo('notes.txt'), state };
}

// Your answer to NOTES, on its way to claude, and held until it's the session's turn to run.
const ON_ITS_WAY = new GivenAnswers().sending([NOTES.id]);
const ALLOWED: PermissionAnswer = { runId: 'run-1', requestId: NOTES.id, decision: 'allow' };
const HELD = new GivenAnswers().holding({ answer: ALLOWED });

test('the change that the permission prompt asks about waits for your answer', () => {
  // Given
  const requests = [NOTES, GUIDE];

  // When
  const latest = LatestChange.of(requests, new GivenAnswers());

  // Then
  assert.deepEqual(latest, notes('waiting'));
});

test('it stays the same one while nothing about it has changed', () => {
  // Given
  const latest = notes('waiting');

  // When
  const next = LatestChange.of([NOTES], new GivenAnswers(), latest);

  // Then
  assert.equal(next, latest);
});

test('before Claude has asked about a change, there is none', () => {
  // Given
  const requests = [BUILD];

  // When
  const latest = LatestChange.of(requests, new GivenAnswers());

  // Then
  assert.equal(latest, undefined);
});

test('the next change that the prompt asks about takes its place', () => {
  // Given
  const latest = notes('allowed');

  // When
  const next = LatestChange.of([GUIDE], new GivenAnswers(), latest);

  // Then
  assert.deepEqual(next, { id: GUIDE.id, change: changeTo('guide.md'), state: 'waiting' });
});

test('one that waits behind a command comes only once the prompt asks about it', () => {
  // Given
  const latest = notes('allowed');

  // When
  const next = LatestChange.of([BUILD, GUIDE], new GivenAnswers(), latest);

  // Then
  assert.equal(next, latest);
});

test('one behind a question comes at once, as the conversation asks the question', () => {
  // Given
  const requests = [QUESTION, NOTES];

  // When
  const latest = LatestChange.of(requests, new GivenAnswers());

  // Then
  assert.deepEqual(latest, notes('waiting'));
});

test('an answer says what came of the change it was to, and of no other', () => {
  // Given
  const latest = notes('waiting');

  // When
  const answered = [
    LatestChange.answered(NOTES.id, 'allow', latest)?.state,
    LatestChange.answered(NOTES.id, 'allow-session', latest)?.state,
    LatestChange.answered(NOTES.id, 'deny', latest)?.state,
    LatestChange.answered(BUILD.id, 'allow', latest)?.state,
  ];

  // Then
  assert.deepEqual(answered, ['allowed', 'allowed', 'denied', 'waiting']);
});

test('a change you allowed stays so while your answer is on its way, and once claude has it', () => {
  // Given
  const latest = notes('allowed');

  // When
  const onItsWay = LatestChange.of([NOTES], ON_ITS_WAY, latest);
  const taken = LatestChange.of([], ON_ITS_WAY, onItsWay);

  // Then
  assert.deepEqual([onItsWay?.state, taken?.state], ['allowed', 'allowed']);
});

test("a change whose answer couldn't go waits again", () => {
  // Given
  const latest = notes('allowed');

  // When
  const next = LatestChange.of([NOTES], ON_ITS_WAY.notSent(NOTES.id, 'Claude has stopped waiting.'), latest);

  // Then
  assert.deepEqual(next, notes('waiting'));
});

test('a change that Claude dropped before your answer is stopped', () => {
  // Given
  const latest = notes('waiting');

  // When
  const next = LatestChange.of([], new GivenAnswers(), latest);

  // Then
  assert.deepEqual(next, notes('stopped'));
});

test("a change you allowed stays so while your answer waits for the session's turn", () => {
  // Given
  const latest = notes('allowed');

  // When
  const next = LatestChange.of([NOTES], HELD, latest);

  // Then
  assert.equal(next, latest);
});

test('a change you allowed stays so once claude has the answer that waited, whichever the chat hears of first', () => {
  // Given
  const latest = notes('allowed');

  // When
  const next = [HELD, HELD.taken(NOTES.id)].map((answers) => LatestChange.of([], answers, latest));

  // Then
  assert.deepEqual(next, [latest, latest]);
});

test('a change that Claude dropped while your answer waited is stopped, as nothing was allowed', () => {
  // Given
  const latest = notes('allowed');

  // When
  const next = LatestChange.of([], HELD.notSent(NOTES.id, 'Claude no longer waits on this.'), latest);

  // Then
  assert.deepEqual(next, notes('stopped'));
});
