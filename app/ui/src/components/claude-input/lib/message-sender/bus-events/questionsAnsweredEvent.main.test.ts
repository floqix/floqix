// Tests for your answer to the questions Claude asks, on the event bus
// (questionsAnsweredEvent.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockChatPage } from '../../chat-page/mockChatPage.main.ts';
import { ClaudeRun } from '../../chat-runs/claude-run/claudeRun.main.ts';
import { QuestionsAnsweredEvent } from './questionsAnsweredEvent.main.ts';

test('has its session, its run, the request and what you answered in its metadata', () => {
  // Given
  const run = new ClaudeRun(new MockChatPage(7), 'run-1');
  const event = new QuestionsAnsweredEvent(run, 'r1', { reply: 'Neither.' });

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { tabId: 7, runId: 'run-1', requestId: 'r1', reply: { reply: 'Neither.' } });
});

test('gives claude what you answered', async () => {
  // Given
  const run = new ClaudeRun(new MockChatPage(7), 'run-1');
  const given: unknown[] = [];
  run.workedOnBy({ steer: () => {}, interrupt: () => {}, answerPermission: () => false, answerQuestions: (...answer) => given.push(answer) > 0 });
  const event = new QuestionsAnsweredEvent(run, 'r1', { reply: 'Neither.' });

  // When
  event.give();

  // Then
  assert.deepEqual({ given, waited: await event.given.promise }, { given: [['r1', { reply: 'Neither.' }]], waited: true });
});
