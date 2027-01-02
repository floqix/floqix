// Tests for your answer to what Claude asks to do, on the event bus
// (permissionAnsweredEvent.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockChatPage } from '../../chat-page/mockChatPage.main.ts';
import { ClaudeRun } from '../../chat-runs/claude-run/claudeRun.main.ts';
import { PermissionAnsweredEvent } from './permissionAnsweredEvent.main.ts';

// A run in the session of the tab with the ID 7, in which claude waits on you for the request r1
// alone, and your answers to it as claude gets them (given).
function runThatAsks() {
  const run = new ClaudeRun(new MockChatPage(7), 'run-1');
  const given: string[][] = [];
  run.workedOnBy({
    steer: () => {},
    interrupt: () => {},
    answerPermission: (requestId, decision) => given.push([requestId, decision]) > 0 && requestId === 'r1',
    answerQuestions: () => false,
  });
  run.showPermissions([{ id: 'r1', tool: 'Bash', question: 'Do you want to run this command?' }]);
  return { run, given };
}

test('has its session, its run, the request and your decision in its metadata, and not what waits for claude to have it', () => {
  // Given
  const event = new PermissionAnsweredEvent(runThatAsks().run, 'r1', 'allow');

  // When
  const metadata = event.metadata();

  // Then
  assert.deepEqual(metadata, { tabId: 7, runId: 'run-1', requestId: 'r1', decision: 'allow' });
});

test('lets Claude go on, unless you denied what it asked', () => {
  // Given
  const { run } = runThatAsks();

  // When
  const goesOn = ['allow', 'allow-session', 'deny'].map((decision) => new PermissionAnsweredEvent(run, 'r1', decision).letsClaudeGoOn());

  // Then
  assert.deepEqual(goesOn, [true, true, false]);
});

test('gives claude your answer, and says whether claude still waited on it', async () => {
  // Given
  const { run, given } = runThatAsks();
  const events = ['r1', 'r2'].map((requestId) => new PermissionAnsweredEvent(run, requestId, 'allow'));

  // When
  for (const event of events) event.give();

  // Then
  const waited = await Promise.all(events.map((event) => event.given.promise));
  assert.deepEqual({ given, waited }, { given: [['r1', 'allow'], ['r2', 'allow']], waited: [true, false] });
});

test('claude waits on it until it drops what it asked, or you stop it', () => {
  // Given
  const [dropped, stopped] = [runThatAsks().run, runThatAsks().run];
  const events = [dropped, stopped].map((run) => new PermissionAnsweredEvent(run, 'r1', 'allow'));
  const before = events.map((event) => event.isAwaited());

  // When
  dropped.showPermissions([]);
  stopped.stop();

  // Then
  assert.deepEqual([before, events.map((event) => event.isAwaited())], [[true, true], [false, false]]);
});
