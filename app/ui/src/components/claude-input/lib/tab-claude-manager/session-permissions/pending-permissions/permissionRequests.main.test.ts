// Tests for what the chat shows of claude's permission requests
// (permissionRequests.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ProposedChange } from '../../../../../../lib/bridge.ts';
import { PermissionRequests } from './permissionRequests.main.ts';
import { SampleAsks } from '../sampleAsks.main.ts';
import type { ToolPermissionAsk } from '../../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';

// What an edit would change, as ProposedChanges works it out: in the file that RULED_EDIT is for,
// and in the one that MANUAL_EDIT is.
const TO_CLAUDE_MD: ProposedChange = {
  path: 'src\\CLAUDE.md',
  action: 'edit',
  patch: '@@ -1,1 +1,2 @@\n # Src\n+probe',
  truncated: false,
  lineCount: 2,
  additions: 1,
  deletions: 0,
  compared: true,
};
const TO_NOTES: ProposedChange = { ...TO_CLAUDE_MD, path: 'notes.md', patch: '@@ -1,1 +1,1 @@\n-a\n+b', deletions: 1 };

test('an edit an ask rule holds names the file, the rule and the change, and can be allowed for the session', () => {
  // Given
  const ask = SampleAsks.RULED_EDIT;

  // When
  const request = PermissionRequests.of('r1', ask, TO_CLAUDE_MD);

  // Then
  const expected = {
    id: 'r1',
    tool: 'Edit',
    question: 'Do you want to make this edit to src\\CLAUDE.md?',
    reason: "An ask rule in the project's .claude/settings.json asks before this.",
    change: TO_CLAUDE_MD,
    sessionAllowLabel: 'Allow edits to src\\CLAUDE.md this session',
  };
  assert.deepEqual(request, expected);
});

test('an edit in Manual mode offers every edit for the session, in Accept Edits', () => {
  // Given
  const ask = SampleAsks.MANUAL_EDIT;

  // When
  const request = PermissionRequests.of('r2', ask, TO_NOTES);

  // Then
  const expected = {
    id: 'r2',
    tool: 'Edit',
    question: 'Do you want to make this edit to notes.md?',
    change: TO_NOTES,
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

test("a write asks to edit a file that's there, create one that isn't, or write one that can't be told", () => {
  // Given
  const ask: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'Write',
    input: { file_path: 'C:\\project\\notes.md', content: 'b\n' },
    description: 'notes.md',
  };
  const actions: ProposedChange['action'][] = ['edit', 'create', 'write'];

  // When
  const questions = actions.map((action) => PermissionRequests.of('r5', ask, { ...TO_NOTES, action }).question);

  // Then
  assert.deepEqual(questions, ['Do you want to make this edit to notes.md?', 'Do you want to create notes.md?', 'Do you want to write notes.md?']);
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
  const request = PermissionRequests.of('r23', ask, TO_NOTES);

  // Then
  const expected = {
    id: 'r23',
    tool: 'Edit',
    question: 'Do you want to make this edit to notes.md?',
    change: TO_NOTES,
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
  const request = PermissionRequests.of('r13', ask, TO_CLAUDE_MD);

  // Then
  const expected = {
    id: 'r13',
    tool: 'Edit',
    question: 'Do you want to make this edit to src\\CLAUDE.md?',
    reason: "An ask rule in the project's .claude/settings.json asks before this.",
    change: TO_CLAUDE_MD,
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
