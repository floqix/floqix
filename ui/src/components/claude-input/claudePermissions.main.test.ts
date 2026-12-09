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

// The answer in a line claude reads (see permissionAnswer), taken apart.
function parsed(line: string) {
  assert.ok(line.endsWith('\n'), 'one line, ended');
  return JSON.parse(line);
}

test('an edit an ask rule holds names the file, the rule and the change, and can be allowed for the session', () => {
  assert.deepEqual(ClaudePermissions.requestOf('r1', RULED_EDIT), {
    id: 'r1',
    tool: 'Edit',
    question: 'Do you want to make this edit to src\\CLAUDE.md?',
    reason: "An ask rule in the project's .claude/settings.json asks before this.",
    patch: '-# Src\n+# Src\n+probe',
    patchCut: false,
    sessionAllow: 'Allow edits to src\\CLAUDE.md this session',
  });
});

test('an edit in Manual mode offers every edit for the session, in Accept Edits', () => {
  const request = ClaudePermissions.requestOf('r2', MANUAL_EDIT);
  assert.equal(request.sessionAllow, 'Allow all edits this session');
  assert.equal(request.sessionMode, 'acceptEdits');
  assert.equal(request.alwaysAllow, undefined);
  assert.equal(request.reason, undefined);
});

test("a read outside Claude's folders says why, with the path and the rule it offers for the session", () => {
  assert.deepEqual(ClaudePermissions.requestOf('r3', OUTSIDE_READ), {
    id: 'r3',
    tool: 'Read',
    question: 'Do you want to allow Read?',
    reason: 'Path is outside allowed working directories',
    subject: 'C:\\Windows\\win.ini',
    sessionAllow: 'Allow Read(//c/Windows/**) this session',
  });
});

test('a command shows the command, can be allowed again for the session, and offers its rule for the project', () => {
  const request = ClaudePermissions.requestOf('r4', COMMAND);
  assert.equal(request.question, 'Do you want to run this command?');
  assert.equal(request.subject, 'npm test');
  assert.equal(request.sessionAllow, 'Allow this command this session');
  assert.equal(request.alwaysAllow, 'Always allow Bash(npm test:*) in this project');
});

test('Write asks to write the file, with its content as added lines', () => {
  const request = ClaudePermissions.requestOf('r5', {
    subtype: 'can_use_tool',
    tool_name: 'Write',
    input: { file_path: 'C:\\project\\a.md', content: 'one\ntwo\n' },
    description: 'a.md',
  });
  assert.equal(request.question, 'Do you want to write a.md?');
  assert.equal(request.patch, '+one\n+two');
});

test("a change too long to keep is cut short, and says so", () => {
  const request = ClaudePermissions.requestOf('r6', {
    subtype: 'can_use_tool',
    tool_name: 'Write',
    input: { file_path: 'C:\\project\\big.txt', content: 'x'.repeat(ClaudeSteps.MAX_PATCH * 2) },
  });
  assert.equal(request.patch?.length, ClaudeSteps.MAX_PATCH);
  assert.equal(request.patchCut, true);
});

test("Claude Code's own sentence is the question, and colour codes are left out", () => {
  const request = ClaudePermissions.requestOf('r7', {
    subtype: 'can_use_tool',
    tool_name: 'WebFetch',
    title: 'Claude wants to fetch example.com',
    input: { url: 'https://example.com' },
    decision_reason: '\u001b[33mNot on the allowed list\u001b[39m',
  });
  assert.equal(request.question, 'Claude wants to fetch example.com');
  assert.equal(request.reason, 'Not on the allowed list');
  assert.equal(request.subject, '{\n  "url": "https://example.com"\n}');
});

test('nothing more is offered when claude says not to, or offers what the app can\'t name', () => {
  const suppressed = ClaudePermissions.requestOf('r8', { ...COMMAND, suppress_always_allow_rule: true });
  assert.equal(suppressed.alwaysAllow, undefined);
  assert.equal(suppressed.sessionAllow, undefined);
  const odd: ToolPermissionAsk = {
    ...COMMAND,
    permission_suggestions: [
      ...(COMMAND.permission_suggestions ?? []),
      { type: 'removeRules', rules: [{ toolName: 'Bash' }], behavior: 'deny', destination: 'localSettings' },
    ],
  };
  const request = ClaudePermissions.requestOf('r9', odd);
  assert.equal(request.alwaysAllow, undefined);
  assert.equal(request.sessionAllow, 'Allow this command this session');
});

test('a switch to Bypass Permissions that claude offers is never offered', () => {
  const bypass: ToolPermissionAsk = { ...MANUAL_EDIT, permission_suggestions: [{ type: 'setMode', mode: 'bypassPermissions', destination: 'session' }] };
  const request = ClaudePermissions.requestOf('r23', bypass);
  assert.equal(request.sessionAllow, 'Allow edits to notes.md this session', "the app's own way to allow it instead");
  assert.equal(request.sessionMode, undefined);
  assert.equal(request.alwaysAllow, undefined);
  assert.equal(parsed(ClaudePermissions.answer('r23', bypass, 'allow-session')).response.response.updatedPermissions, undefined);
});

test('a call only you may answer, each time, is never allowed for the session', () => {
  const personal: ToolPermissionAsk = { ...RULED_EDIT, requires_user_interaction: true };
  assert.equal(ClaudePermissions.requestOf('r10', personal).sessionAllow, undefined);
  const grants = new ClaudePermissions();
  grants.grant(RULED_EDIT, 'allow-session');
  assert.equal(grants.grantedAnswer('r11', personal), undefined);
  assert.equal(grants.grantedAnswer('r12', { ...RULED_EDIT, suppress_always_allow_rule: true }), undefined);
});

test("claude's change for the session isn't offered for a call an ask rule holds, as the rule would still ask", () => {
  const offered: ToolPermissionAsk = { ...RULED_EDIT, permission_suggestions: MANUAL_EDIT.permission_suggestions };
  const request = ClaudePermissions.requestOf('r13', offered);
  assert.equal(request.sessionAllow, 'Allow edits to src\\CLAUDE.md this session');
  assert.equal(request.sessionMode, undefined);
  assert.equal(request.alwaysAllow, undefined);
  const matched: ToolPermissionAsk = {
    ...MANUAL_EDIT,
    matched_ask_rule: { source: 'projectSettings', tool_name: 'Edit', rule_content: '/notes.md' },
  };
  assert.equal(ClaudePermissions.requestOf('r14', matched).sessionAllow, 'Allow edits to notes.md this session');
});

test('Allow lets the call go ahead as Claude made it', () => {
  assert.deepEqual(parsed(ClaudePermissions.answer('r1', RULED_EDIT, 'allow')), {
    type: 'control_response',
    response: { subtype: 'success', request_id: 'r1', response: { behavior: 'allow', updatedInput: RULED_EDIT.input } },
  });
});

test('allowing from now on applies what claude offered, and only that', () => {
  const answer = parsed(ClaudePermissions.answer('r4', COMMAND, 'allow-always')).response.response;
  assert.deepEqual(answer.updatedPermissions, COMMAND.permission_suggestions);
  const nothingOffered = parsed(ClaudePermissions.answer('r1', RULED_EDIT, 'allow-always')).response.response;
  assert.equal(nothingOffered.updatedPermissions, undefined);
  assert.equal(nothingOffered.behavior, 'allow');
});

test("allowing for the session applies claude's change for the session, when that's the way to", () => {
  const everyEdit = parsed(ClaudePermissions.answer('r2', MANUAL_EDIT, 'allow-session')).response.response;
  assert.deepEqual(everyEdit.updatedPermissions, MANUAL_EDIT.permission_suggestions);
  const command = parsed(ClaudePermissions.answer('r4', COMMAND, 'allow-session')).response.response;
  assert.equal(command.behavior, 'allow');
  assert.equal(command.updatedPermissions, undefined);
});

test('an edit to a file allowed for the session goes ahead without asking, and one to another file asks', () => {
  const grants = new ClaudePermissions();
  grants.grant(RULED_EDIT, 'allow-session');
  const again: ToolPermissionAsk = { ...RULED_EDIT, input: { ...RULED_EDIT.input, old_string: 'probe', new_string: 'probe 2' } };
  assert.deepEqual(parsed(grants.grantedAnswer('r15', again) ?? ''), {
    type: 'control_response',
    response: { subtype: 'success', request_id: 'r15', response: { behavior: 'allow', updatedInput: again.input } },
  });
  const rewrite: ToolPermissionAsk = { ...RULED_EDIT, tool_name: 'Write', input: { file_path: 'C:\\project\\src\\CLAUDE.md', content: 'x' } };
  assert.ok(grants.grantedAnswer('r16', rewrite), 'any change to the same file');
  const other: ToolPermissionAsk = { ...RULED_EDIT, input: { ...RULED_EDIT.input, file_path: 'C:\\project\\CLAUDE.md' }, description: 'CLAUDE.md' };
  assert.equal(grants.grantedAnswer('r17', other), undefined);
  // Allowing it once, or denying it, keeps nothing.
  const none = new ClaudePermissions();
  none.grant(other, 'allow');
  none.grant(other, 'deny');
  assert.equal(none.grantedAnswer('r18', other), undefined);
});

test('a command allowed for the session runs again without asking, and no other command does', () => {
  const grants = new ClaudePermissions();
  grants.grant(COMMAND, 'allow-session');
  assert.ok(grants.grantedAnswer('r19', COMMAND));
  assert.equal(grants.grantedAnswer('r20', { ...COMMAND, input: { command: 'npm test && npm run build' } }), undefined);
  assert.equal(grants.grantedAnswer('r21', { ...COMMAND, tool_name: 'PowerShell' }), undefined);
  assert.deepEqual(grants.grantArgs(), [], 'the app answers the command itself');
});

test("claude's rules and folders for the session start the chat's later claudes", () => {
  const grants = new ClaudePermissions();
  grants.grant(OUTSIDE_READ, 'allow-session');
  assert.deepEqual(grants.grantArgs(), ['--allowedTools', 'Read(//c/Windows/**)']);
  assert.equal(grants.grantedAnswer('r22', OUTSIDE_READ), undefined, 'claude allows it by the rule itself');
  // From an offer that also lasts beyond the session, only what's for the session is kept.
  grants.grant(
    {
      ...COMMAND,
      permission_suggestions: [
        ...(COMMAND.permission_suggestions ?? []),
        { type: 'addDirectories', directories: [os.tmpdir(), path.join(os.tmpdir(), 'no-such-folder-here')], destination: 'session' },
      ],
    },
    'allow-always',
  );
  assert.deepEqual(grants.grantArgs(), ['--allowedTools', 'Read(//c/Windows/**)']);
  assert.deepEqual(grants.grantedFolders(), [os.tmpdir()], 'only the folders still there');
});

test('Deny refuses the call and stops Claude, as No does in Claude Code', () => {
  const answer = parsed(ClaudePermissions.answer('r1', RULED_EDIT, 'deny')).response.response;
  assert.equal(answer.behavior, 'deny');
  assert.equal(answer.interrupt, true);
  assert.match(answer.message, /doesn't want to proceed/);
});

test('a question is answered at once, telling Claude to ask in its reply', () => {
  const line = ClaudePermissions.automaticAnswer('q1', { subtype: 'can_use_tool', tool_name: 'AskUserQuestion', input: { questions: [] } });
  assert.ok(line);
  const answer = parsed(line).response.response;
  assert.equal(answer.behavior, 'deny');
  assert.match(answer.message, /reply/);
  assert.equal(ClaudePermissions.automaticAnswer('r1', RULED_EDIT), undefined);
});

test('a request the app does not answer is refused, so claude does not wait on it', () => {
  assert.deepEqual(parsed(ClaudePermissions.refusal('d1', 'request_user_dialog')), {
    type: 'control_response',
    response: { subtype: 'error', request_id: 'd1', error: "The app doesn't answer request_user_dialog requests." },
  });
});
