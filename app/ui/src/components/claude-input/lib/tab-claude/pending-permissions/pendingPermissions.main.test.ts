// Tests for what a chat's claude waits on you to allow or deny (pendingPermissions.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Testing } from '../../../../../../../host/src/testing.ts';
import { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import { MockSavedTabs } from '../../../../../lib/mockSavedTabs.main.ts';
import type { ToolPermissionAsk } from '../../interfaces/ToolPermissionAsk.main.ts';
import { SampleAsks } from '../../sampleAsks.main.ts';
import { SessionGrants } from '../../sessionGrants.main.ts';
import { WrittenClaudeCli } from '../../writtenClaudeCli.main.ts';
import { HeldProposedChanges } from './heldProposedChanges.main.ts';
import { PendingPermissions } from './pendingPermissions.main.ts';

// What the tests read of the app's answer to a request.
type Answer = { response: { request_id: string; response: { behavior: string } } };

// Claude's request for access to shop-api's sessions, as claude 2.1.358 sends it for a tool
// that only you may answer for.
const ACCESS: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'mcp__floqix__request_access',
  display_name: 'floqix - Request access to a project (MCP)',
  input: { project: 'shop-api', reason: 'To see how the limit was chosen.' },
  requires_user_interaction: true,
};

// What the claude of the session on T-12, in Garden, waits on you for: nothing yet. shop-api is
// another project. shown is what the chat has been told to show you, each time it was, by the IDs
// of the requests, and changes compares what Claude would write once the test says so.
function pending() {
  const saved = new MockSavedTabs();
  saved.addProject({ id: 2, name: 'shop-api' });
  const cli = new WrittenClaudeCli<Answer>();
  const server = new AppMcpServer(() => {}, { tabId: MockSavedTabs.ON_TASK, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks() });
  const changes = new HeldProposedChanges();
  const shown: string[][] = [];
  const permissions = new PendingPermissions(cli, new SessionGrants(), server, changes, () => shown.push(permissions.requests().map(({ id }) => id)));
  return { saved, cli, permissions, changes, shown };
}

// The answers claude has been given, by the IDs of its requests.
function answers(cli: WrittenClaudeCli<Answer>) {
  return cli.written.map(({ response }) => [response.request_id, response.response.behavior]);
}

test("a call that needs your permission waits on you, in claude's words", () => {
  // Given
  const { cli, permissions, shown } = pending();

  // When
  permissions.add('r1', SampleAsks.COMMAND);

  // Then
  const [request] = permissions.requests();
  assert.deepEqual({ shown, question: request.question, answers: answers(cli) }, { shown: [['r1']], question: 'Do you want to run this command?', answers: [] });
});

test('a change to a file waits on you once it has been compared with the file', async () => {
  // Given
  const { permissions, changes, shown } = pending();
  permissions.add('r1', SampleAsks.MANUAL_EDIT);
  const before = [...shown];

  // When
  changes.compare();
  await Testing.waitFor(() => shown.length > 0);

  // Then
  const [request] = permissions.requests();
  assert.deepEqual({ before, shown, path: request.change?.path }, { before: [], shown: [['r1']], path: 'notes.md' });
});

test('a request made after a change is shown after it, however long the change takes to compare', async () => {
  // Given
  const { permissions, changes, shown } = pending();
  permissions.add('r1', SampleAsks.MANUAL_EDIT);
  permissions.add('r2', SampleAsks.COMMAND);

  // When
  changes.compare();
  await Testing.waitFor(() => permissions.requests().length > 0);

  // Then
  assert.deepEqual(shown, [[], ['r1', 'r2']]);
});

test("a change that claude no longer waits for by the time it's compared isn't shown", async () => {
  // Given
  const { permissions, changes, shown } = pending();
  permissions.add('r1', SampleAsks.MANUAL_EDIT);
  permissions.add('r2', SampleAsks.RULED_EDIT);
  permissions.cancel('r1');

  // When
  changes.compare();
  await Testing.waitFor(() => shown.length > 0);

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
  const { saved, cli, permissions } = pending();
  permissions.add('r1', ACCESS);

  // When
  permissions.answer('r1', 'allow');

  // Then
  assert.deepEqual({ access: saved.saved.projectAccess, answers: answers(cli) }, { access: [{ readerId: 1, projectId: 2 }], answers: [['r1', 'allow']] });
});

test('your Deny does nothing but tell claude', () => {
  // Given
  const { saved, cli, permissions } = pending();
  permissions.add('r1', ACCESS);

  // When
  permissions.answer('r1', 'deny');

  // Then
  assert.deepEqual({ access: saved.saved.projectAccess, answers: answers(cli) }, { access: undefined, answers: [['r1', 'deny']] });
});

test("the app's own tool that has nothing to ask you goes ahead at once, to tell Claude why", () => {
  // Given
  const { cli, permissions, shown } = pending();
  const wrong: ToolPermissionAsk = { ...ACCESS, input: { project: 'no such project', reason: 'To see it.' } };

  // When
  permissions.add('r1', wrong);

  // Then
  assert.deepEqual({ shown, answers: answers(cli) }, { shown: [], answers: [['r1', 'allow']] });
});

test('a second request for what you have just allowed goes ahead with the first', () => {
  // Given
  const { cli, permissions } = pending();
  permissions.add('r1', ACCESS);
  permissions.add('r2', ACCESS);

  // When
  permissions.answer('r1', 'allow');

  // Then
  assert.deepEqual({ waiting: permissions.ids(), answers: answers(cli) }, { waiting: [], answers: [['r1', 'allow'], ['r2', 'allow']] });
});

test("a call you've allowed for the session goes ahead the next time, and so does one that waits", () => {
  // Given
  const { cli, permissions } = pending();
  permissions.add('r1', SampleAsks.COMMAND);
  permissions.add('r2', SampleAsks.COMMAND);

  // When
  permissions.answer('r1', 'allow-session');
  permissions.add('r3', SampleAsks.COMMAND);

  // Then
  assert.deepEqual({ waiting: permissions.ids(), answers: answers(cli) }, { waiting: [], answers: [['r1', 'allow'], ['r2', 'allow'], ['r3', 'allow']] });
});
