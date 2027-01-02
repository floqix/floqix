// Tests for keeping what you've allowed for the rest of each tab's session
// (sessionPermissions.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import { test } from 'node:test';
import { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import { MockSavedTabs } from '../../../../../services/session-store/mockSavedTabs.main.ts';
import { AnswerRecordingClaude } from './answerRecordingClaude.main.ts';
import { SampleAsks } from './sampleAsks.main.ts';
import { SessionPermissions } from './sessionPermissions.main.ts';

// The tab of the session on T-12.
const TAB = MockSavedTabs.ON_TASK;

// What claude's arguments for the tab's next claude are, once SampleAsks.OUTSIDE_READ is allowed
// for the session.
const READS_ALLOWED = ['--allowedTools', 'Read(//c/Windows/**)'];

// Has the tab's claude ask to read a folder outside the session's (SampleAsks.OUTSIDE_READ), and
// allows that for the session, for which nothing was allowed before.
function allowReadForSession() {
  SessionPermissions.forget(TAB);
  const saved = new MockSavedTabs();
  const server = new AppMcpServer(() => {}, { tabId: TAB, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks() });
  const pending = SessionPermissions.pendingFor(TAB, new AnswerRecordingClaude(), server, { cwd: os.tmpdir() }, () => {});
  pending.add('r1', SampleAsks.OUTSIDE_READ);
  pending.answer('r1', 'allow-session');
}

test("what you've allowed for a session holds for the claude its chat starts next", () => {
  // Given
  allowReadForSession();

  // When
  const args = SessionPermissions.ruleArgs(TAB);

  // Then
  assert.deepEqual(args, READS_ALLOWED);
});

test("what you've allowed for a session is allowed again once the app has taken it up", () => {
  // Given
  allowReadForSession();
  const kept = SessionPermissions.kept(TAB);
  SessionPermissions.forget(TAB);

  // When
  SessionPermissions.takeUp(TAB, kept);

  // Then
  assert.deepEqual(SessionPermissions.ruleArgs(TAB), READS_ALLOWED);
});

test('nothing is allowed any more for a session that was deleted', () => {
  // Given
  allowReadForSession();

  // When
  SessionPermissions.forget(TAB);

  // Then
  assert.deepEqual(SessionPermissions.ruleArgs(TAB), []);
});

test("what you've allowed for a session isn't allowed in another tab's", () => {
  // Given
  allowReadForSession();

  // When
  const args = SessionPermissions.ruleArgs(TAB + 1);

  // Then
  assert.deepEqual(args, []);
});
