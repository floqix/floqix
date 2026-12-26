// Tests for your permission for what Claude does in a chat's session
// (sessionPermissions.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { PermissionResult } from '../../../../../lib/claude-client/claudeClient.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { MockSavedTabs } from '../../../../../lib/mockSavedTabs.main.ts';
import { SampleAsks } from './sampleAsks.main.ts';
import { SessionPermissions } from './sessionPermissions.main.ts';

// A claude that keeps the answers it's given (answers), each as the ID of its request and
// whether that goes ahead.
class AnsweredClaude {
  readonly answers: [string, PermissionResult['behavior']][] = [];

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
// and for which you've allowed nothing. shop-api is another project.
function pending() {
  SessionPermissions.forget(MockSavedTabs.ON_TASK);
  const saved = new MockSavedTabs();
  saved.addProject({ id: 2, name: 'shop-api' });
  const claude = new AnsweredClaude();
  const server = new AppMcpServer(() => {}, { tabId: MockSavedTabs.ON_TASK, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks() });
  return { saved, claude, permissions: new SessionPermissions(MockSavedTabs.ON_TASK, claude, server) };
}

test("a call that needs your permission waits on you, in claude's words", () => {
  // Given
  const { claude, permissions } = pending();

  // When
  const waits = permissions.add('r1', SampleAsks.COMMAND);

  // Then
  const [request] = permissions.requests();
  assert.deepEqual({ waits, question: request.question, answers: claude.answers }, { waits: true, question: 'Do you want to run this command?', answers: [] });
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
  const { claude, permissions } = pending();
  const wrong: ToolPermissionAsk = { ...ACCESS, input: { project: 'no such project', reason: 'To see it.' } };

  // When
  const waits = permissions.add('r1', wrong);

  // Then
  assert.deepEqual({ waits, answers: claude.answers }, { waits: false, answers: [['r1', 'allow']] });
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
  const waits = permissions.add('r3', SampleAsks.COMMAND);

  // Then
  assert.deepEqual({ waits, answers: claude.answers }, { waits: false, answers: [['r1', 'allow'], ['r2', 'allow'], ['r3', 'allow']] });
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
