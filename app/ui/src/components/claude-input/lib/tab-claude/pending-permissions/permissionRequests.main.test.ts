// Tests for what the chat shows of claude's permission requests
// (permissionRequests.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WriteDiff } from '../writeDiff.main.ts';
import { PermissionRequests } from './permissionRequests.main.ts';
import { SampleAsks } from '../../sampleAsks.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';

test('an edit an ask rule holds names the file, the rule and the change, and can be allowed for the session', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const request = PermissionRequests.of('r1', ask);

  // Then
  const expected = {
    id: 'r1',
    tool: 'Edit',
    question: 'Do you want to make this edit to src\\CLAUDE.md?',
    reason: "An ask rule in the project's .claude/settings.json asks before this.",
    patch: '-# Src\n+# Src\n+probe',
    patchCut: false,
    sessionAllowLabel: 'Allow edits to src\\CLAUDE.md this session',
  };
  assert.deepEqual(request, expected);
});

test('an edit in Manual mode offers every edit for the session, in Accept Edits', () => {
  // Given
  const ask = SampleAsks.MANUAL_EDIT;

  // When
  const request = PermissionRequests.of('r2', ask);

  // Then
  const expected = {
    id: 'r2',
    tool: 'Edit',
    question: 'Do you want to make this edit to notes.md?',
    patch: '-a\n+b',
    patchCut: false,
    sessionAllowLabel: 'Allow all edits this session',
    sessionMode: 'acceptEdits',
  };
  assert.deepEqual(request, expected);
});

test("a read outside Claude's folders says why, with the path and the rule it offers for the session", () => {
  // Given
  const ask = SampleAsks.OUTSIDE_READ;

  // When
  const request = PermissionRequests.of('r3', ask);

  // Then
  const expected = {
    id: 'r3',
    tool: 'Read',
    question: 'Do you want to allow Read?',
    reason: 'Path is outside allowed working directories',
    subject: 'C:\\Windows\\win.ini',
    sessionAllowLabel: 'Allow Read(//c/Windows/**) this session',
  };
  assert.deepEqual(request, expected);
});

test('a command shows the command, can be allowed again for the session, and offers its rule for the project', () => {
  // Given
  const ask = SampleAsks.COMMAND;

  // When
  const request = PermissionRequests.of('r4', ask);

  // Then
  const expected = {
    id: 'r4',
    tool: 'Bash',
    question: 'Do you want to run this command?',
    subject: 'npm test',
    sessionAllowLabel: 'Allow this command this session',
    alwaysAllowLabel: 'Always allow Bash(npm test:*) in this project',
  };
  assert.deepEqual(request, expected);
});

test('Write asks to write the file, with its content as added lines', () => {
  // Given
  const ask: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'Write',
    input: { file_path: 'C:\\project\\a.md', content: 'one\ntwo\n' },
    description: 'a.md',
  };

  // When
  const request = PermissionRequests.of('r5', ask);

  // Then
  const expected = {
    id: 'r5',
    tool: 'Write',
    question: 'Do you want to write a.md?',
    patch: '+one\n+two',
    patchCut: false,
    sessionAllowLabel: 'Allow edits to a.md this session',
  };
  assert.deepEqual(request, expected);
});

test('a change too long to keep is truncated, and says so', () => {
  // Given
  const content = 'x'.repeat(WriteDiff.MAX_PATCH * 2);
  const ask: ToolPermissionAsk = { subtype: 'can_use_tool', tool_name: 'Write', input: { file_path: 'C:\\project\\big.txt', content } };

  // When
  const request = PermissionRequests.of('r6', ask);

  // Then
  const expected = {
    id: 'r6',
    tool: 'Write',
    question: 'Do you want to write C:\\project\\big.txt?',
    patch: `+${content}`.slice(0, WriteDiff.MAX_PATCH),
    patchCut: true,
    sessionAllowLabel: 'Allow edits to C:\\project\\big.txt this session',
  };
  assert.deepEqual(request, expected);
});

test("Claude Code's own sentence is the question, and colour codes are left out", () => {
  // Given
  const ask: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'WebFetch',
    title: 'Claude wants to fetch example.com',
    input: { url: 'https://example.com' },
    decision_reason: '\u001b[33mNot on the allowed list\u001b[39m',
  };

  // When
  const request = PermissionRequests.of('r7', ask);

  // Then
  const expected = {
    id: 'r7',
    tool: 'WebFetch',
    question: 'Claude wants to fetch example.com',
    reason: 'Not on the allowed list',
    subject: '{\n  "url": "https://example.com"\n}',
  };
  assert.deepEqual(request, expected);
});

test('nothing more is offered when claude says not to', () => {
  // Given
  const ask: ToolPermissionAsk = { ...SampleAsks.COMMAND, suppress_always_allow_rule: true };

  // When
  const request = PermissionRequests.of('r8', ask);

  // Then
  const expected = { id: 'r8', tool: 'Bash', question: 'Do you want to run this command?', subject: 'npm test' };
  assert.deepEqual(request, expected);
});

test("nothing more is offered when claude offers what the app can't name", () => {
  // Given
  const ask: ToolPermissionAsk = {
    ...SampleAsks.COMMAND,
    permission_suggestions: [
      ...(SampleAsks.COMMAND.permission_suggestions ?? []),
      { type: 'removeRules', rules: [{ toolName: 'Bash' }], behavior: 'deny', destination: 'localSettings' },
    ],
  };

  // When
  const request = PermissionRequests.of('r9', ask);

  // Then
  const expected = {
    id: 'r9',
    tool: 'Bash',
    question: 'Do you want to run this command?',
    subject: 'npm test',
    sessionAllowLabel: 'Allow this command this session',
  };
  assert.deepEqual(request, expected);
});

test('a switch to Bypass Permissions that claude offers is never offered', () => {
  // Given
  const ask = SampleAsks.BYPASS;

  // When
  const request = PermissionRequests.of('r23', ask);

  // Then
  const expected = {
    id: 'r23',
    tool: 'Edit',
    question: 'Do you want to make this edit to notes.md?',
    patch: '-a\n+b',
    patchCut: false,
    // The app's own way to allow it instead.
    sessionAllowLabel: 'Allow edits to notes.md this session',
  };
  assert.deepEqual(request, expected);
});

test('a call only you may answer, each time, is never offered for the session', () => {
  // Given
  const ask: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, requires_user_interaction: true };

  // When
  const request = PermissionRequests.of('r10', ask);

  // Then
  assert.equal(request.sessionAllowLabel, undefined);
});

test("claude's change for the session isn't offered for a call an ask rule holds, as the rule would still ask", () => {
  // Given
  const ask: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, permission_suggestions: SampleAsks.MANUAL_EDIT.permission_suggestions };

  // When
  const request = PermissionRequests.of('r13', ask);

  // Then
  const expected = {
    id: 'r13',
    tool: 'Edit',
    question: 'Do you want to make this edit to src\\CLAUDE.md?',
    reason: "An ask rule in the project's .claude/settings.json asks before this.",
    patch: '-# Src\n+# Src\n+probe',
    patchCut: false,
    sessionAllowLabel: 'Allow edits to src\\CLAUDE.md this session',
  };
  assert.deepEqual(request, expected);
});

test("claude's change for the session isn't offered for a call claude says an ask rule matched", () => {
  // Given
  const ask: ToolPermissionAsk = {
    ...SampleAsks.MANUAL_EDIT,
    matched_ask_rule: { source: 'projectSettings', tool_name: 'Edit', rule_content: '/notes.md' },
  };

  // When
  const request = PermissionRequests.of('r14', ask);

  // Then
  assert.equal(request.sessionAllowLabel, 'Allow edits to notes.md this session');
});

test('questions Claude asks you go to the chat, with the first as the question and the call that asks them', () => {
  // Given
  const ask = SampleAsks.QUESTION;

  // When
  const request = PermissionRequests.of('q1', ask);

  // Then
  const expected = { id: 'q1', tool: 'AskUserQuestion', question: 'Which layout do you want?', questions: SampleAsks.QUESTIONS, toolUseId: 'toolu_01Questions' };
  assert.deepEqual(request, expected);
});

test('a question call with no question that can be asked is asked as any other call', () => {
  // Given
  const ask: ToolPermissionAsk = { ...SampleAsks.QUESTION, input: { questions: [{ question: 'Which?', options: [] }] } };

  // When
  const request = PermissionRequests.of('q2', ask);

  // Then
  assert.equal(request.questions, undefined);
});
