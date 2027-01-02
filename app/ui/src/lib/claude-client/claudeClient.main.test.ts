// Tests for the app's client of a claude (claudeClient.main.ts): what goes to claude, and what
// its listener hears of what claude prints, which is written here as claude 2.1.358 prints it.
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ClaudeClient } from './claudeClient.main.ts';
import type { AllowPermissionResult } from './interfaces/AllowPermissionResult.main.ts';
import type { ClaudeListener } from './interfaces/ClaudeListener.main.ts';
import type { DenyPermissionResult } from './interfaces/DenyPermissionResult.main.ts';
import { RecordingClaudeCli } from '../claude-cli/recordingClaudeCli.main.ts';

// What the tests read of a line that goes to claude: a request of the app's, or its answer to one
// of claude's.
type Written = { request_id: string; request: object; response: object };

const START = { type: 'system', subtype: 'init', model: 'claude-opus-5-6', permissionMode: 'default' };
const REPLY = { type: 'assistant', message: { model: 'claude-opus-5-6', content: [{ type: 'text', text: 'Done.' }] } };
const ECHO = { type: 'user', uuid: 'message-1', isReplay: true };
const RESULT = { type: 'result', result: 'Done.' };
const EDIT = { subtype: 'can_use_tool', tool_name: 'Edit', input: { file_path: 'notes.txt' } };

// A claude that keeps what the app writes to it, and the client of it that tells listener.
function client(listener?: Partial<ClaudeListener>, options?: { takenUp: boolean }) {
  const cli = new RecordingClaudeCli<Written>();
  return { cli, claude: new ClaudeClient(cli, listener, options) };
}

// A listener that keeps what it hears that tells the order things come in (heard).
function orderListener() {
  const heard: string[] = [];
  const listener: Partial<ClaudeListener> = {
    turnUnderWay: () => heard.push('turn under way'),
    messageRead: ({ type }) => heard.push(`read ${type}`),
    messageReadEarlier: ({ type }) => heard.push(`read ${type} earlier`),
    allRead: () => heard.push('all read'),
    caughtUp: () => heard.push('caught up'),
    turnStarted: () => heard.push('turn started'),
    turnStartedEarlier: () => heard.push('turn started earlier'),
    messageTaken: () => heard.push('message taken'),
    turnEnded: () => heard.push('turn ended'),
  };
  return { heard, listener };
}

test('a message goes to claude with its ID', () => {
  // Given
  const { cli, claude } = client();

  // When
  claude.sendMessage('message-1', 'Water the trees');

  // Then
  const expected = { type: 'user', uuid: 'message-1', session_id: '', parent_tool_use_id: null, message: { role: 'user', content: 'Water the trees' } };
  assert.deepEqual(cli.written, [expected]);
});

test('only a message to Claude goes to claude as one', () => {
  // Given
  const { cli, claude } = client();
  const allow: AllowPermissionResult = { behavior: 'allow', updatedInput: {} };

  // When
  claude.interrupt();
  claude.sendMessage('message-1', 'Water the trees');
  claude.answerPermission('edit-1', allow);

  // Then
  assert.deepEqual(cli.messages, [cli.written[1]]);
});

test('each thing the app has claude do is a request of its own, in order', () => {
  // Given
  const { cli, claude } = client();

  // When
  claude.interrupt();
  claude.interrupt({ cancelQueued: true });
  void claude.setPermissionMode('plan');
  void claude.setModel('opus');
  void claude.applyFlagSettings({ effortLevel: 'high' });
  void claude.settings();
  void claude.initializationResult();
  void claude.mcpServerStatus();
  void claude.reloadPlugins();
  void claude.reloadSkills();
  void claude.planLimits();
  void claude.taskOutput('b1');
  claude.stopTask('b1');
  void claude.rewindFiles('message-1', { dryRun: true });

  // Then
  const expected = [
    { subtype: 'interrupt' },
    { subtype: 'interrupt', cancel_queued: true },
    { subtype: 'set_permission_mode', mode: 'plan' },
    { subtype: 'set_model', model: 'opus' },
    { subtype: 'apply_flag_settings', settings: { effortLevel: 'high' } },
    { subtype: 'get_settings' },
    { subtype: 'initialize' },
    { subtype: 'mcp_status' },
    { subtype: 'reload_plugins' },
    { subtype: 'reload_skills' },
    { subtype: 'get_usage', skip_behaviors: true },
    { subtype: 'get_task_output', task_id: 'b1' },
    { subtype: 'stop_task', task_id: 'b1' },
    { subtype: 'rewind_files', user_message_id: 'message-1', dry_run: true },
  ];
  assert.deepEqual(cli.written.map(({ request }) => request), expected);
});

test('what goes to claude is one line for each message', () => {
  // Given
  const { cli, claude } = client();
  const deny: DenyPermissionResult = { behavior: 'deny', message: 'Not\nnow.', interrupt: true };

  // When
  claude.sendMessage('message-1', 'Two\nlines');
  claude.interrupt();
  claude.answerPermission('edit-1', deny);

  // Then
  assert.match(cli.text, /^(\{.*\}\n){3}$/);
});

test('claude is asked only once what it says as an app starts to talk to it', async () => {
  // Given
  const { cli, claude } = client();
  const first = claude.initializationResult();

  // When
  const second = claude.initializationResult();
  cli.answer({ subtype: 'success', response: { commands: [] } });

  // Then
  assert.deepEqual({ answers: [await first, await second], asked: cli.written.length }, { answers: [{ commands: [] }, { commands: [] }], asked: 1 });
});

test("a change claude couldn't make says why, and what it couldn't say is undefined", async () => {
  // Given
  const { cli, claude } = client();
  const asked = [claude.setModel('opus'), claude.reloadPlugins()];

  // When
  cli.print(...cli.written.map(({ request_id }) => ({ type: 'control_response', response: { subtype: 'error', request_id, error: 'Unsupported control request' } })));

  // Then
  assert.deepEqual(await Promise.all(asked), ['Unsupported control request', undefined]);
});

test("once claude has ended, nothing it was asked or is asked still waits", async () => {
  // Given
  const { cli, claude } = client();
  const asked = [claude.setModel('opus'), claude.settings()];

  // When
  cli.emit('close', 1, null);

  // Then
  assert.deepEqual(await Promise.all([...asked, claude.mcpServerStatus()]), ['claude exited.', undefined, undefined]);
});

test('the listener hears of each message before what the message says, and then that all is read', () => {
  // Given
  const { heard, listener } = orderListener();
  const { cli } = client(listener);

  // When
  cli.print(START, ECHO, REPLY, RESULT);

  // Then
  assert.deepEqual(heard, [
    'turn under way', 'read system', 'turn started',
    'read user', 'message taken',
    'turn under way', 'read assistant',
    'read result', 'turn ended',
    'all read',
  ]);
});

test('what claude printed before the app last quit is told as earlier, until it has caught up', () => {
  // Given
  const { heard, listener } = orderListener();
  const { cli } = client(listener, { takenUp: true });

  // When
  cli.print(START, ECHO);
  cli.emit('caughtUp');
  cli.print(RESULT);

  // Then
  assert.deepEqual(heard, ['read system earlier', 'turn started earlier', 'read user earlier', 'caught up', 'read result', 'turn ended', 'all read']);
});

test("a last message that claude didn't end with a line break is read as claude ends", () => {
  // Given
  const { heard, listener } = orderListener();
  const { cli } = client(listener);
  cli.emit('stdout', JSON.stringify(RESULT));

  // When
  cli.emit('close', 0, null);

  // Then
  assert.deepEqual(heard, ['all read', 'read result', 'turn ended']);
});

test('claude waits for the answer to its request to use a tool, and gets it', () => {
  // Given
  const asked: unknown[] = [];
  const { cli, claude } = client({ permissionAsked: (id, ask) => asked.push(id, ask) });
  cli.print({ type: 'control_request', request_id: 'edit-1', request: EDIT });
  const allow: AllowPermissionResult = { behavior: 'allow', updatedInput: EDIT.input };

  // When
  claude.answerPermission('edit-1', allow);

  // Then
  const answer = { type: 'control_response', response: { subtype: 'success', request_id: 'edit-1', response: { behavior: 'allow', updatedInput: EDIT.input } } };
  assert.deepEqual({ asked, written: cli.written }, { asked: ['edit-1', EDIT], written: [answer] });
});

test("a message for the app's MCP server gets what the listener answers", () => {
  // Given
  const { cli } = client({ mcpMessage: ({ id }, server) => ({ jsonrpc: '2.0', id, result: { server } }) });

  // When
  cli.print({ type: 'control_request', request_id: 'mcp-1', request: { subtype: 'mcp_message', server_name: 'floqix', message: { jsonrpc: '2.0', id: 3, method: 'ping' } } });

  // Then
  const reply = { jsonrpc: '2.0', id: 3, result: { server: 'floqix' } };
  assert.deepEqual(cli.written, [{ type: 'control_response', response: { subtype: 'success', request_id: 'mcp-1', response: { mcp_response: reply } } }]);
});

test('a request the app does not answer is refused, so claude does not wait on it', () => {
  // Given
  const { cli } = client();

  // When
  cli.print(
    { type: 'control_request', request_id: 'dialog-1', request: { subtype: 'request_user_dialog' } },
    { type: 'control_request', request_id: 'edit-1', request: EDIT },
    { type: 'control_request', request_id: 'odd-1' },
  );

  // Then
  const refused = (id: string, kind: string) => ({ type: 'control_response', response: { subtype: 'error', request_id: id, error: `The app doesn't answer ${kind} requests.` } });
  assert.deepEqual(cli.written, [refused('dialog-1', 'request_user_dialog'), refused('edit-1', 'can_use_tool'), refused('odd-1', 'such')]);
});
