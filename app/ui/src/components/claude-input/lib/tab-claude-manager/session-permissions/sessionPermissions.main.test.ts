// Tests for your permission for what Claude does in a chat's session
// (sessionPermissions.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import { test } from 'node:test';
import { Wait } from '../../../../../../../host/src/test-helpers/wait.ts';
import { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { PermissionResult } from '../../../../../lib/claude-client/interfaces/PermissionResult.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { MockSavedTabs } from '../../../../../services/session-store/mockSavedTabs.main.ts';
import { SampleAsks } from './sampleAsks.main.ts';
import { SessionPermissions } from './sessionPermissions.main.ts';

// A claude that keeps the answers it's given (answers), each as the ID of its request and
// whether that goes ahead.
class AnsweredClaude {
  readonly answers: [string, string][] = [];

  answerPermission(id: string, { behavior }: PermissionResult) {
    this.answers.push([id, behavior]);
  }
}

// Claude's request for access to shop-api's sessions, as claude 2.1.358 sends it for a tool
// that only you may answer for.
const ACCESS: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'mcp__floqix__request_access',
  display_name: 'floqix - Request access to a project (MCP)',
  input: { project: 'shop-api', reason: 'To see how the limit was chosen.' },
  requires_user_interaction: true,
};

// The permissions of the session on T-12, in Garden, whose claude waits on you for nothing yet,
// and for which you've allowed nothing. shop-api is another project. shown is what the chat has
// been told to show you, each time it was, by the IDs of the requests.
function pending() {
  SessionPermissions.forget(MockSavedTabs.ON_TASK);
  const saved = new MockSavedTabs();
  saved.addProject({ id: 2, name: 'shop-api' });
  const claude = new AnsweredClaude();
  const server = new AppMcpServer(() => {}, { tabId: MockSavedTabs.ON_TASK, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks() });
  const shown: string[][] = [];
  const onAsk = () => shown.push(permissions.requests().map(({ id }) => id));
  const permissions: SessionPermissions = new SessionPermissions(MockSavedTabs.ON_TASK, claude, server, { folder: os.tmpdir() }, onAsk);
  return { saved, claude, permissions, shown };
}

test("a call that needs your permission waits on you, in claude's words", () => {
  // Given
  const { claude, permissions, shown } = pending();

  // When
  permissions.add('r1', SampleAsks.COMMAND);

  // Then
  const [request] = permissions.requests();
  assert.deepEqual({ shown, question: request.question, answers: claude.answers }, { shown: [['r1']], question: 'Do you want to run this command?', answers: [] });
});

test('a change to a file waits on you once it has been compared with the file', async () => {
  // Given
  const { permissions, shown } = pending();

  // When
  permissions.add('r1', SampleAsks.MANUAL_EDIT);
  const atFirst = [...shown];
  await Wait.until(() => shown.length > 0);

  // Then
  const [request] = permissions.requests();
  assert.deepEqual({ atFirst, shown, path: request.change?.path }, { atFirst: [], shown: [['r1']], path: 'notes.md' });
});

test('a request made after a change is shown after it, however long the change takes to compare', async () => {
  // Given
  const { permissions, shown } = pending();

  // When
  permissions.add('r1', SampleAsks.MANUAL_EDIT);
  permissions.add('r2', SampleAsks.COMMAND);
  await Wait.until(() => permissions.requests().length > 0);

  // Then
  assert.deepEqual(shown, [[], ['r1', 'r2']]);
});

test("a change that claude no longer waits for by the time it's compared isn't shown", async () => {
  // Given
  const { permissions, shown } = pending();
  permissions.add('r1', SampleAsks.MANUAL_EDIT);
  permissions.add('r2', SampleAsks.RULED_EDIT);

  // When
  permissions.cancel('r1');
  await Wait.until(() => shown.length > 0);

  // Then
  assert.deepEqual(shown, [['r2']]);
});

test("a request of the app's own tool waits on you in the tool's words, with nothing to allow beyond it", () => {
  // Given
  const { permissions } = pending();

  // When
  permissions.add('r1', ACCESS);

  // Then
  const expected = {
    id: 'r1',
    tool: 'mcp__floqix__request_access',
    question: 'Do you want to let the sessions in Garden read those in shop-api?',
    reason: 'Garden is on your local machine. This holds until you revoke it in Settings.',
    subject: "Claude's reason: To see how the limit was chosen.",
    allowLabel: 'Allow',
  };
  assert.deepEqual(permissions.requests(), [expected]);
});

test('your Allow does what the tool is for, and lets claude go on', () => {
  // Given
  const { saved, claude, permissions } = pending();
  permissions.add('r1', ACCESS);

  // When
  permissions.answer('r1', 'allow');

  // Then
  assert.deepEqual({ access: saved.saved.projectAccess, answers: claude.answers }, { access: [{ readerId: 1, projectId: 2 }], answers: [['r1', 'allow']] });
});

test('your Deny does nothing but tell claude', () => {
  // Given
  const { saved, claude, permissions } = pending();
  permissions.add('r1', ACCESS);

  // When
  permissions.answer('r1', 'deny');

  // Then
  assert.deepEqual({ access: saved.saved.projectAccess, answers: claude.answers }, { access: undefined, answers: [['r1', 'deny']] });
});

test("the app's own tool that has nothing to ask you goes ahead at once, to tell Claude why", () => {
  // Given
  const { claude, permissions, shown } = pending();
  const wrong: ToolPermissionAsk = { ...ACCESS, input: { project: 'no such project', reason: 'To see it.' } };

  // When
  permissions.add('r1', wrong);

  // Then
  assert.deepEqual({ shown, answers: claude.answers }, { shown: [], answers: [['r1', 'allow']] });
});

test('a second request for what you have just allowed goes ahead with the first', () => {
  // Given
  const { claude, permissions } = pending();
  permissions.add('r1', ACCESS);
  permissions.add('r2', ACCESS);

  // When
  permissions.answer('r1', 'allow');

  // Then
  assert.deepEqual({ waiting: permissions.ids(), answers: claude.answers }, { waiting: [], answers: [['r1', 'allow'], ['r2', 'allow']] });
});

test("a call you've allowed for the session goes ahead the next time, and so does one that waits", () => {
  // Given
  const { claude, permissions } = pending();
  permissions.add('r1', SampleAsks.COMMAND);
  permissions.add('r2', SampleAsks.COMMAND);

  // When
  permissions.answer('r1', 'allow-session');
  permissions.add('r3', SampleAsks.COMMAND);

  // Then
  assert.deepEqual({ waiting: permissions.ids(), answers: claude.answers }, { waiting: [], answers: [['r1', 'allow'], ['r2', 'allow'], ['r3', 'allow']] });
});

test("what you've allowed for a session holds for the claude its chat starts next", () => {
  // Given
  const { permissions } = pending();
  permissions.add('r1', SampleAsks.OUTSIDE_READ);

  // When
  permissions.answer('r1', 'allow-session');

  // Then
  assert.deepEqual(SessionPermissions.ruleArgs(MockSavedTabs.ON_TASK), ['--allowedTools', 'Read(//c/Windows/**)']);
});

test("what you've allowed for a session is allowed again once the app has taken it up", () => {
  // Given
  const { permissions } = pending();
  permissions.add('r1', SampleAsks.OUTSIDE_READ);
  permissions.answer('r1', 'allow-session');
  const kept = permissions.kept();
  SessionPermissions.forget(MockSavedTabs.ON_TASK);

  // When
  SessionPermissions.takeUp(MockSavedTabs.ON_TASK, kept);

  // Then
  assert.deepEqual(SessionPermissions.ruleArgs(MockSavedTabs.ON_TASK), ['--allowedTools', 'Read(//c/Windows/**)']);
});

test('nothing is allowed any more for a session that was deleted', () => {
  // Given
  const { permissions } = pending();
  permissions.add('r1', SampleAsks.OUTSIDE_READ);
  permissions.answer('r1', 'allow-session');

  // When
  SessionPermissions.forget(MockSavedTabs.ON_TASK);

  // Then
  assert.deepEqual(SessionPermissions.ruleArgs(MockSavedTabs.ON_TASK), []);
});
