// Tests for what the chat shows of claude's permission requests, and the answers it
// sends back (claudePermissions.main.ts). The requests are written as claude 2.1.332
// printed them, started with --permission-prompt-tool stdio. npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ClaudePermissions } from './claudePermissions.main.ts';
import type { ToolPermissionAsk } from './lib/interfaces/ToolPermissionAsk.main.ts';
import { ClaudeSteps } from './claudeSteps.main.ts';

// An edit that an ask rule in the project's .claude/settings.json holds for you.
const RULED_EDIT: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'Edit',
  display_name: 'Edit',
  input: { file_path: 'C:\\project\\src\\CLAUDE.md', old_string: '# Src', new_string: '# Src\nprobe', replace_all: false },
  description: 'src\\CLAUDE.md',
  decision_reason_type: 'rule',
  decision_reason_rule_source: 'projectSettings',
};

// An edit in Manual mode, which offers to accept every edit for the session.
const MANUAL_EDIT: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'Edit',
  display_name: 'Edit',
  input: { file_path: 'C:\\project\\notes.md', old_string: 'a', new_string: 'b', replace_all: false },
  description: 'notes.md',
  permission_suggestions: [{ type: 'setMode', mode: 'acceptEdits', destination: 'session' }],
};

// A file read outside the folders Claude works in.
const OUTSIDE_READ: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'Read',
  display_name: 'Read',
  input: { file_path: 'C:\\Windows\\win.ini' },
  description: 'C:\\Windows\\win.ini',
  permission_suggestions: [
    { type: 'addRules', rules: [{ toolName: 'Read', ruleContent: '//c/Windows/**' }], behavior: 'allow', destination: 'session' },
  ],
  decision_reason: 'Path is outside allowed working directories',
  decision_reason_type: 'workingDir',
};

// A command, which offers a rule for the project.
const COMMAND: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'Bash',
  display_name: 'Bash',
  input: { command: 'npm test', description: 'Run the tests' },
  permission_suggestions: [
    { type: 'addRules', rules: [{ toolName: 'Bash', ruleContent: 'npm test:*' }], behavior: 'allow', destination: 'localSettings' },
  ],
};

// An edit in Manual mode for which claude offers a switch to Bypass Permissions instead.
const BYPASS: ToolPermissionAsk = { ...MANUAL_EDIT, permission_suggestions: [{ type: 'setMode', mode: 'bypassPermissions', destination: 'session' }] };

// Another edit to the file that RULED_EDIT changes.
const RULED_EDIT_AGAIN: ToolPermissionAsk = { ...RULED_EDIT, input: { ...RULED_EDIT.input, old_string: 'probe', new_string: 'probe 2' } };

// Questions Claude asks you, as claude asks permission for them: one whose options have
// previews, and one where you may pick more than one.
const QUESTIONS = [
  {
    question: 'Which layout do you want?',
    header: 'Layout',
    options: [
      { label: 'Rows', description: 'Stack items one below another.', preview: '+------+\n| item |\n+------+' },
      { label: 'Grid', description: 'Arrange items side by side.', preview: '+---+---+\n| 1 | 2 |\n+---+---+' },
    ],
    multiSelect: false,
  },
  {
    question: 'Which sizes?',
    header: 'Sizes',
    options: [
      { label: 'Small', description: 'Compact items.' },
      { label: 'Large', description: 'Bigger items.' },
    ],
    multiSelect: true,
  },
];
const QUESTION: ToolPermissionAsk = {
  subtype: 'can_use_tool',
  tool_name: 'AskUserQuestion',
  display_name: 'AskUserQuestion',
  input: { questions: QUESTIONS },
  tool_use_id: 'toolu_01Questions',
  requires_user_interaction: true,
};

// The answer in a line claude reads (see permissionAnswer), taken apart. That each such
// line is one line, ended, is the last test's.
function parsed(line: string) {
  return JSON.parse(line);
}

// What you've allowed for a chat's session, once you've allowed the call ask for it.
function allowedForSession(ask: ToolPermissionAsk) {
  const grants = new ClaudePermissions();
  grants.grant(ask, 'allow-session');
  return grants;
}

test('an edit an ask rule holds names the file, the rule and the change, and can be allowed for the session', () => {
  // Given
  const ask = RULED_EDIT;

  // When
  const request = ClaudePermissions.requestOf('r1', ask);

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
  const ask = MANUAL_EDIT;

  // When
  const request = ClaudePermissions.requestOf('r2', ask);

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
  const ask = OUTSIDE_READ;

  // When
  const request = ClaudePermissions.requestOf('r3', ask);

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
  const ask = COMMAND;

  // When
  const request = ClaudePermissions.requestOf('r4', ask);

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
  const request = ClaudePermissions.requestOf('r5', ask);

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
  const content = 'x'.repeat(ClaudeSteps.MAX_PATCH * 2);
  const ask: ToolPermissionAsk = { subtype: 'can_use_tool', tool_name: 'Write', input: { file_path: 'C:\\project\\big.txt', content } };

  // When
  const request = ClaudePermissions.requestOf('r6', ask);

  // Then
  const expected = {
    id: 'r6',
    tool: 'Write',
    question: 'Do you want to write C:\\project\\big.txt?',
    patch: `+${content}`.slice(0, ClaudeSteps.MAX_PATCH),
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
  const request = ClaudePermissions.requestOf('r7', ask);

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
  const ask: ToolPermissionAsk = { ...COMMAND, suppress_always_allow_rule: true };

  // When
  const request = ClaudePermissions.requestOf('r8', ask);

  // Then
  const expected = { id: 'r8', tool: 'Bash', question: 'Do you want to run this command?', subject: 'npm test' };
  assert.deepEqual(request, expected);
});

test("nothing more is offered when claude offers what the app can't name", () => {
  // Given
  const ask: ToolPermissionAsk = {
    ...COMMAND,
    permission_suggestions: [
      ...(COMMAND.permission_suggestions ?? []),
      { type: 'removeRules', rules: [{ toolName: 'Bash' }], behavior: 'deny', destination: 'localSettings' },
    ],
  };

  // When
  const request = ClaudePermissions.requestOf('r9', ask);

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
  const ask = BYPASS;

  // When
  const request = ClaudePermissions.requestOf('r23', ask);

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

test('a switch to Bypass Permissions that claude offers is never made by allowing the call for the session', () => {
  // Given
  const ask = BYPASS;

  // When
  const answer = parsed(ClaudePermissions.answer('r23', ask, 'allow-session')).response.response;

  // Then
  assert.equal(answer.updatedPermissions, undefined);
});

test('a call only you may answer, each time, is never offered for the session', () => {
  // Given
  const ask: ToolPermissionAsk = { ...RULED_EDIT, requires_user_interaction: true };

  // When
  const request = ClaudePermissions.requestOf('r10', ask);

  // Then
  assert.equal(request.sessionAllowLabel, undefined);
});

test('a call only you may answer, each time, is never allowed by what you allowed for the session', () => {
  // Given
  const grants = allowedForSession(RULED_EDIT);
  const personal: ToolPermissionAsk = { ...RULED_EDIT, requires_user_interaction: true };

  // When
  const line = grants.grantedAnswer('r11', personal);

  // Then
  assert.equal(line, undefined);
});

test('a call claude says nothing kept may answer is never allowed by what you allowed for the session', () => {
  // Given
  const grants = allowedForSession(RULED_EDIT);
  const suppressed: ToolPermissionAsk = { ...RULED_EDIT, suppress_always_allow_rule: true };

  // When
  const line = grants.grantedAnswer('r12', suppressed);

  // Then
  assert.equal(line, undefined);
});

test("claude's change for the session isn't offered for a call an ask rule holds, as the rule would still ask", () => {
  // Given
  const ask: ToolPermissionAsk = { ...RULED_EDIT, permission_suggestions: MANUAL_EDIT.permission_suggestions };

  // When
  const request = ClaudePermissions.requestOf('r13', ask);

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
    ...MANUAL_EDIT,
    matched_ask_rule: { source: 'projectSettings', tool_name: 'Edit', rule_content: '/notes.md' },
  };

  // When
  const request = ClaudePermissions.requestOf('r14', ask);

  // Then
  assert.equal(request.sessionAllowLabel, 'Allow edits to notes.md this session');
});

test('Allow lets the call go ahead as Claude made it', () => {
  // Given
  const ask = RULED_EDIT;

  // When
  const line = ClaudePermissions.answer('r1', ask, 'allow');

  // Then
  const expected = {
    type: 'control_response',
    response: { subtype: 'success', request_id: 'r1', response: { behavior: 'allow', updatedInput: RULED_EDIT.input } },
  };
  assert.deepEqual(parsed(line), expected);
});

test('allowing from now on applies what claude offered', () => {
  // Given
  const ask = COMMAND;

  // When
  const answer = parsed(ClaudePermissions.answer('r4', ask, 'allow-always')).response.response;

  // Then
  assert.deepEqual(answer.updatedPermissions, COMMAND.permission_suggestions);
});

test('allowing from now on, when claude offered nothing, allows the call and only that', () => {
  // Given
  const ask = RULED_EDIT;

  // When
  const answer = parsed(ClaudePermissions.answer('r1', ask, 'allow-always')).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: RULED_EDIT.input };
  assert.deepEqual(answer, expected);
});

test("allowing for the session applies claude's change for the session, when that's the way to", () => {
  // Given
  const ask = MANUAL_EDIT;

  // When
  const answer = parsed(ClaudePermissions.answer('r2', ask, 'allow-session')).response.response;

  // Then
  assert.deepEqual(answer.updatedPermissions, MANUAL_EDIT.permission_suggestions);
});

test("allowing for the session applies none of claude's changes when the app allows the call itself", () => {
  // Given
  const ask = COMMAND;

  // When
  const answer = parsed(ClaudePermissions.answer('r4', ask, 'allow-session')).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: COMMAND.input };
  assert.deepEqual(answer, expected);
});

test('an edit to a file allowed for the session goes ahead without asking', () => {
  // Given
  const grants = allowedForSession(RULED_EDIT);

  // When
  const line = grants.grantedAnswer('r15', RULED_EDIT_AGAIN);

  // Then
  const expected = {
    type: 'control_response',
    response: { subtype: 'success', request_id: 'r15', response: { behavior: 'allow', updatedInput: RULED_EDIT_AGAIN.input } },
  };
  assert.deepEqual(parsed(line ?? ''), expected);
});

test('any change to a file allowed for the session goes ahead without asking', () => {
  // Given
  const grants = allowedForSession(RULED_EDIT);
  const rewrite: ToolPermissionAsk = { ...RULED_EDIT, tool_name: 'Write', input: { file_path: 'C:\\project\\src\\CLAUDE.md', content: 'x' } };

  // When
  const line = grants.grantedAnswer('r16', rewrite);

  // Then
  assert.ok(line, 'any change to the same file');
});

test('an edit to another file than one allowed for the session asks', () => {
  // Given
  const grants = allowedForSession(RULED_EDIT);
  const other: ToolPermissionAsk = { ...RULED_EDIT, input: { ...RULED_EDIT.input, file_path: 'C:\\project\\CLAUDE.md' }, description: 'CLAUDE.md' };

  // When
  const line = grants.grantedAnswer('r17', other);

  // Then
  assert.equal(line, undefined);
});

test('allowing an edit once, or denying it, keeps nothing', () => {
  // Given
  const other: ToolPermissionAsk = { ...RULED_EDIT, input: { ...RULED_EDIT.input, file_path: 'C:\\project\\CLAUDE.md' }, description: 'CLAUDE.md' };
  const none = new ClaudePermissions();
  none.grant(other, 'allow');
  none.grant(other, 'deny');

  // When
  const line = none.grantedAnswer('r18', other);

  // Then
  assert.equal(line, undefined);
});

test('a command allowed for the session runs again without asking', () => {
  // Given
  const grants = allowedForSession(COMMAND);

  // When
  const line = grants.grantedAnswer('r19', COMMAND);

  // Then
  assert.ok(line);
});

test('no other command runs without asking once a command is allowed for the session', () => {
  // Given
  const grants = allowedForSession(COMMAND);

  // When
  const lines = [
    grants.grantedAnswer('r20', { ...COMMAND, input: { command: 'npm test && npm run build' } }),
    grants.grantedAnswer('r21', { ...COMMAND, tool_name: 'PowerShell' }),
  ];

  // Then
  assert.deepEqual(lines, [undefined, undefined]);
});

test("a command allowed for the session isn't a rule the chat's later claudes start with", () => {
  // Given
  const grants = new ClaudePermissions();

  // When
  grants.grant(COMMAND, 'allow-session');

  // Then
  assert.deepEqual(grants.grantArgs(), [], 'the app answers the command itself');
});

test("claude's rules for the session start the chat's later claudes", () => {
  // Given
  const grants = new ClaudePermissions();

  // When
  grants.grant(OUTSIDE_READ, 'allow-session');

  // Then
  assert.deepEqual(grants.grantArgs(), ['--allowedTools', 'Read(//c/Windows/**)']);
});

test("a call claude allows by its rule for the session isn't answered by the app", () => {
  // Given
  const grants = allowedForSession(OUTSIDE_READ);

  // When
  const line = grants.grantedAnswer('r22', OUTSIDE_READ);

  // Then
  assert.equal(line, undefined, 'claude allows it by the rule itself');
});

// What claude offers with COMMAND, and with it folders for the session, one of them not
// there: an offer that also lasts beyond the session.
function lastingOffer(): ToolPermissionAsk {
  return {
    ...COMMAND,
    permission_suggestions: [
      ...(COMMAND.permission_suggestions ?? []),
      { type: 'addDirectories', directories: [os.tmpdir(), path.join(os.tmpdir(), 'no-such-folder-here')], destination: 'session' },
    ],
  };
}

test("claude's rules that last beyond the session don't start the chat's later claudes", () => {
  // Given
  const grants = allowedForSession(OUTSIDE_READ);

  // When
  // From an offer that also lasts beyond the session, only what's for the session is kept.
  grants.grant(lastingOffer(), 'allow-always');

  // Then
  assert.deepEqual(grants.grantArgs(), ['--allowedTools', 'Read(//c/Windows/**)']);
});

test("claude's folders for the session start the chat's later claudes, while they're there", () => {
  // Given
  const grants = allowedForSession(OUTSIDE_READ);

  // When
  // From an offer that also lasts beyond the session, only what's for the session is kept.
  grants.grant(lastingOffer(), 'allow-always');

  // Then
  assert.deepEqual(grants.grantedFolders(), [os.tmpdir()], 'only the folders still there');
});

test('Deny refuses the call and stops Claude, as No does in Claude Code', () => {
  // Given
  const ask = RULED_EDIT;

  // When
  const answer = parsed(ClaudePermissions.answer('r1', ask, 'deny')).response.response;

  // Then
  // What it tells Claude is the next test's.
  const expected = { behavior: 'deny', message: answer.message, interrupt: true };
  assert.deepEqual(answer, expected);
});

test("Deny tells Claude you don't want to proceed", () => {
  // Given
  const ask = RULED_EDIT;

  // When
  const answer = parsed(ClaudePermissions.answer('r1', ask, 'deny')).response.response;

  // Then
  assert.match(answer.message, /doesn't want to proceed/);
});

test('questions Claude asks you go to the chat, with the first as the question and the call that asks them', () => {
  // Given
  const ask = QUESTION;

  // When
  const request = ClaudePermissions.requestOf('q1', ask);

  // Then
  const expected = { id: 'q1', tool: 'AskUserQuestion', question: 'Which layout do you want?', questions: QUESTIONS, toolUseId: 'toolu_01Questions' };
  assert.deepEqual(request, expected);
});

test('a question call with no question that can be asked is asked as any other call', () => {
  // Given
  const ask: ToolPermissionAsk = { ...QUESTION, input: { questions: [{ question: 'Which?', options: [] }] } };

  // When
  const request = ClaudePermissions.requestOf('q2', ask);

  // Then
  assert.equal(request.questions, undefined);
});

test('your answers go to claude as what the tool was called with, with the answers beside the questions', () => {
  // Given
  const answers = { 'Which layout do you want?': 'Grid', 'Which sizes?': 'Small, Large' };

  // When
  const answer = parsed(ClaudePermissions.answerQuestions('q1', QUESTION, { answers })).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: { questions: QUESTIONS, answers } };
  assert.deepEqual(answer, expected);
});

test('a reply of your own goes to claude as the response, in place of answers', () => {
  // Given
  const reply = 'Neither, I want a list.';

  // When
  const answer = parsed(ClaudePermissions.answerQuestions('q1', QUESTION, { reply })).response.response;

  // Then
  const expected = { behavior: 'allow', updatedInput: { questions: QUESTIONS, answers: {}, response: reply } };
  assert.deepEqual(answer, expected);
});

test('a request the app does not answer is refused, so claude does not wait on it', () => {
  // Given
  const subtype = 'request_user_dialog';

  // When
  const line = ClaudePermissions.refusal('d1', subtype);

  // Then
  const expected = {
    type: 'control_response',
    response: { subtype: 'error', request_id: 'd1', error: "The app doesn't answer request_user_dialog requests." },
  };
  assert.deepEqual(parsed(line), expected);
});

test('each line the app sends claude is one line, ended', () => {
  // Given
  const grants = allowedForSession(RULED_EDIT);

  // When
  const lines = [
    ClaudePermissions.answer('r23', BYPASS, 'allow-session'),
    ClaudePermissions.answer('r1', RULED_EDIT, 'allow'),
    ClaudePermissions.answer('r4', COMMAND, 'allow-always'),
    ClaudePermissions.answer('r1', RULED_EDIT, 'allow-always'),
    ClaudePermissions.answer('r2', MANUAL_EDIT, 'allow-session'),
    ClaudePermissions.answer('r4', COMMAND, 'allow-session'),
    grants.grantedAnswer('r15', RULED_EDIT_AGAIN),
    ClaudePermissions.answer('r1', RULED_EDIT, 'deny'),
    ClaudePermissions.answerQuestions('q1', QUESTION, { answers: { 'Which sizes?': 'Small' } }),
    ClaudePermissions.refusal('d1', 'request_user_dialog'),
  ];

  // Then
  assert.deepEqual(lines.filter((line) => !line?.endsWith('\n')), []);
});
