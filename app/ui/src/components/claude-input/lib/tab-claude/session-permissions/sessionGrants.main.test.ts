// Tests for what you've allowed for the rest of a chat's session (sessionGrants.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { SampleAsks } from './sampleAsks.main.ts';
import { SessionGrants } from './sessionGrants.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';

// What you've allowed for a chat's session, once you've allowed the call ask for it.
function allowedForSession(ask: ToolPermissionAsk) {
  const grants = new SessionGrants();
  grants.grant(ask, 'allow-session');
  return grants;
}

// What claude offers with SampleAsks.COMMAND, and with it folders for the session, one of
// them not there: an offer that also lasts beyond the session.
function lastingOffer(): ToolPermissionAsk {
  return {
    ...SampleAsks.COMMAND,
    permission_suggestions: [
      ...(SampleAsks.COMMAND.permission_suggestions ?? []),
      { type: 'addDirectories', directories: [os.tmpdir(), path.join(os.tmpdir(), 'no-such-folder-here')], destination: 'session' },
    ],
  };
}

test('a call only you may answer, each time, is never allowed by what you allowed for the session', () => {
  // Given
  const grants = allowedForSession(SampleAsks.RULED_EDIT);
  const personal: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, requires_user_interaction: true };

  // When
  const allowed = grants.allows(personal);

  // Then
  assert.equal(allowed, false);
});

test('a call claude says nothing kept may answer is never allowed by what you allowed for the session', () => {
  // Given
  const grants = allowedForSession(SampleAsks.RULED_EDIT);
  const suppressed: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, suppress_always_allow_rule: true };

  // When
  const allowed = grants.allows(suppressed);

  // Then
  assert.equal(allowed, false);
});

test('an edit to a file allowed for the session goes ahead without asking', () => {
  // Given
  const grants = allowedForSession(SampleAsks.RULED_EDIT);

  // When
  const allowed = grants.allows(SampleAsks.RULED_EDIT_AGAIN);

  // Then
  assert.equal(allowed, true);
});

test('any change to a file allowed for the session goes ahead without asking', () => {
  // Given
  const grants = allowedForSession(SampleAsks.RULED_EDIT);
  const rewrite: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, tool_name: 'Write', input: { file_path: 'C:\\project\\src\\CLAUDE.md', content: 'x' } };

  // When
  const allowed = grants.allows(rewrite);

  // Then
  assert.equal(allowed, true, 'any change to the same file');
});

test('an edit to another file than one allowed for the session asks', () => {
  // Given
  const grants = allowedForSession(SampleAsks.RULED_EDIT);
  const other: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, input: { ...SampleAsks.RULED_EDIT.input, file_path: 'C:\\project\\CLAUDE.md' }, description: 'CLAUDE.md' };

  // When
  const allowed = grants.allows(other);

  // Then
  assert.equal(allowed, false);
});

test('allowing an edit once, or denying it, keeps nothing', () => {
  // Given
  const other: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, input: { ...SampleAsks.RULED_EDIT.input, file_path: 'C:\\project\\CLAUDE.md' }, description: 'CLAUDE.md' };
  const none = new SessionGrants();
  none.grant(other, 'allow');
  none.grant(other, 'deny');

  // When
  const allowed = none.allows(other);

  // Then
  assert.equal(allowed, false);
});

test('a command allowed for the session runs again without asking', () => {
  // Given
  const grants = allowedForSession(SampleAsks.COMMAND);

  // When
  const allowed = grants.allows(SampleAsks.COMMAND);

  // Then
  assert.equal(allowed, true);
});

test('no other command runs without asking once a command is allowed for the session', () => {
  // Given
  const grants = allowedForSession(SampleAsks.COMMAND);

  // When
  const allowed = [
    grants.allows({ ...SampleAsks.COMMAND, input: { command: 'npm test && npm run build' } }),
    grants.allows({ ...SampleAsks.COMMAND, tool_name: 'PowerShell' }),
  ];

  // Then
  assert.deepEqual(allowed, [false, false]);
});

test("a command allowed for the session isn't a rule the chat's later claudes start with", () => {
  // Given
  const grants = new SessionGrants();

  // When
  grants.grant(SampleAsks.COMMAND, 'allow-session');

  // Then
  assert.deepEqual(grants.grantArgs(), [], 'the app answers the command itself');
});

test("claude's rules for the session start the chat's later claudes", () => {
  // Given
  const grants = new SessionGrants();

  // When
  grants.grant(SampleAsks.OUTSIDE_READ, 'allow-session');

  // Then
  assert.deepEqual(grants.grantArgs(), ['--allowedTools', 'Read(//c/Windows/**)']);
});

test("a call claude allows by its rule for the session isn't answered by the app", () => {
  // Given
  const grants = allowedForSession(SampleAsks.OUTSIDE_READ);

  // When
  const allowed = grants.allows(SampleAsks.OUTSIDE_READ);

  // Then
  assert.equal(allowed, false, 'claude allows it by the rule itself');
});

test("claude's rules that last beyond the session don't start the chat's later claudes", () => {
  // Given
  const grants = allowedForSession(SampleAsks.OUTSIDE_READ);

  // When
  // From an offer that also lasts beyond the session, only what's for the session is kept.
  grants.grant(lastingOffer(), 'allow-always');

  // Then
  assert.deepEqual(grants.grantArgs(), ['--allowedTools', 'Read(//c/Windows/**)']);
});

test("claude's folders for the session start the chat's later claudes, while they're there", () => {
  // Given
  const grants = allowedForSession(SampleAsks.OUTSIDE_READ);

  // When
  // From an offer that also lasts beyond the session, only what's for the session is kept.
  grants.grant(lastingOffer(), 'allow-always');

  // Then
  assert.deepEqual(grants.grantedFolders(), [os.tmpdir()], 'only the folders still there');
});
