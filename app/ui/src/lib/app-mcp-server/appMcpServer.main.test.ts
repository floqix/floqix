// Tests for the app's own MCP server (appMcpServer.main.ts), and for claude taking it as a
// server the app runs. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import type { Artifact } from '../bridge.ts';
import type { ClaudeClient } from '../claude-client/claudeClient.main.ts';
import type { JsonRpcMessage } from '../claude-client/interfaces/JsonRpcMessage.main.ts';
import { TestClaudeProcess } from '../claude-client/testClaudeProcess.main.ts';
import { MockSavedTabs } from '../../services/session-store/mockSavedTabs.main.ts';
import { AppMcpServer } from './appMcpServer.main.ts';
import type { AppMcpServerOptions } from './interfaces/AppMcpServerOptions.main.ts';

// How long claude has to connect to the server and say so, as it reads its settings
// first.
const ANSWER_MS = 45_000;

// What the tests read of the server's answer to a message, in JSON-RPC, with the ID of the
// message it answers as that message gave it.
type Reply = {
  jsonrpc?: string;
  id?: unknown;
  result?: {
    protocolVersion?: string;
    instructions?: string;
    tools?: { name?: string; _meta?: object }[];
    content?: { type?: string; text?: string }[];
    isError?: boolean;
  };
  error?: { code?: number; message?: string };
};

// What the server is given for a session that works on no task (onNoTask), and for one that
// works on one (onTask).
function onNoTask() {
  const saved = new MockSavedTabs();
  return { tabId: MockSavedTabs.ON_NO_TASK, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks() };
}
function onTask() {
  const saved = new MockSavedTabs();
  return { tabId: MockSavedTabs.ON_TASK, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks() };
}

// The answer to message, sent under the name server, from the server of session, or of one
// that works on no task, with the artifacts it handed on.
function send(message: JsonRpcMessage, session: AppMcpServerOptions = onNoTask(), server = AppMcpServer.NAME) {
  const reported: Artifact[] = [];
  // The server's own answer, which the test only reads.
  const reply = new AppMcpServer((artifact) => reported.push(artifact), session).answer(message, server) as Reply;
  return { reply, reported };
}

test('claude starts with the server declared as one the app runs, whose calls time out after ten seconds, and its tools allowed but for those that ask you', () => {
  // Given
  const server = new AppMcpServer(() => {}, onNoTask());

  // When
  const args = server.args();

  // Then
  const config = '{"mcpServers":{"floqix":{"type":"sdk","name":"floqix","timeout":10000}}}';
  const allowed = ['report_artifact', 'list_sessions', 'read_session', 'list_tasks', 'get_task', 'set_task_status', 'create_task', 'update_task'];
  assert.deepEqual(args, ['--mcp-config', config, '--allowedTools', ...allowed.map((name) => `mcp__floqix__${name}`)]);
});

test("only the server's own tools that need your permission each time say what the chat asks you", () => {
  // Given
  const server = new AppMcpServer(() => {}, onTask());
  const names = ['mcp__floqix__request_access', 'mcp__floqix__delete_tasks', 'mcp__floqix__read_session', 'request_access', 'mcp__other__request_access', undefined];

  // When
  const tools = names.map((name) => server.toolThatAsks(name)?.name);

  // Then
  assert.deepEqual(tools, ['request_access', 'delete_tasks', undefined, undefined, undefined, undefined]);
});

test('a ping gets an empty answer, with its ID', () => {
  // Given
  const ping = { jsonrpc: '2.0', id: 3, method: 'ping' };

  // When
  const { reply } = send(ping);

  // Then
  assert.deepEqual(reply, { jsonrpc: '2.0', id: 3, result: {} });
});

test('it says who it is and that it has tools, in the version of MCP claude asks for', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-11-25' } };

  // When
  const { reply } = send(initialize);

  // Then
  // What it tells Claude (instructions) has tests of its own, below.
  const expected = {
    jsonrpc: '2.0',
    id: 0,
    result: {
      protocolVersion: '2025-11-25',
      capabilities: { tools: {} },
      serverInfo: { name: 'floqix', version: '1.0.0' },
      instructions: reply?.result?.instructions,
    },
  };
  assert.deepEqual(reply, expected);
});

test('it speaks a version of MCP of its own when claude names none', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };

  // When
  const { reply } = send(initialize);

  // Then
  assert.equal(reply?.result?.protocolVersion, '2025-06-18');
});

test('it lists its tools, with report_artifact and those for the tasks loaded from the start, but for the one that deletes them', () => {
  // Given
  const list = { jsonrpc: '2.0', id: 1, method: 'tools/list' };

  // When
  const { reply } = send(list);

  // Then
  const tools = (reply?.result?.tools ?? []).map((tool) => ({ name: tool.name, meta: tool._meta }));
  const meta = { 'anthropic/alwaysLoad': true };
  assert.deepEqual(tools, [
    { name: 'report_artifact', meta },
    { name: 'list_sessions', meta: undefined },
    { name: 'read_session', meta: undefined },
    { name: 'request_access', meta: { 'anthropic/requiresUserInteraction': true } },
    { name: 'list_tasks', meta },
    { name: 'get_task', meta },
    { name: 'set_task_status', meta },
    { name: 'create_task', meta },
    { name: 'update_task', meta },
    { name: 'delete_tasks', meta: { 'anthropic/requiresUserInteraction': true } },
  ]);
});

test("every session's Claude is told from the start to ask you with a question when something has to keep running in the background", () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };

  // When
  const { reply } = send(initialize);

  // Then
  assert.match(reply?.result?.instructions ?? '', /^Floqix, the app you run in, tells the user when you end a turn, but not while .* in the background is still running.* ask with AskUserQuestion/);
});

test("every session's Claude is told from the start of the tools that list your sessions, wherever they run, and read one", () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };

  // When
  const { reply } = send(initialize);

  // Then
  assert.match(reply?.result?.instructions ?? '', /\n\nlist_sessions lists the user's sessions in Floqix wherever they run: .* ListAgents lists only those on the machine you run on\. read_session reads what was said in one\.$/);
});

test("the Claude of a session on a task is told that it works on one too, and to keep the task's status true", () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const session = onTask();

  // When
  const { reply } = send(initialize, session);

  // Then
  assert.match(reply?.result?.instructions ?? '', /\n\nThis session works on a task from the user's Tasks page in Floqix.* keep the status true: call set_task_status /);
});

test('the Claude of a session on a host is told to run commands itself, as you may have no terminal there', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const session = { ...onNoTask(), onHost: true };

  // When
  const { reply } = send(initialize, session);

  // Then
  assert.match(reply?.result?.instructions ?? '', /\n\nThis session is remote: .* may have no terminal there .* run commands yourself /);
});

test('only the Claude of a session on a host is told that a tool times out while the app is closed, as no other goes on then', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const sessions = [{ ...onNoTask(), onHost: true }, onNoTask()];

  // When
  const told = sessions.map((session) => send(initialize, session).reply?.result?.instructions?.includes('times out, the app is closed or out of reach: go on without it.'));

  // Then
  assert.deepEqual(told, [true, false]);
});

test('only the Claude of a session on a host is told that your skills and plugins there are copies, as no other has any', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const sessions = [{ ...onNoTask(), onHost: true }, onNoTask()];

  // When
  const told = sessions.map((session) => send(initialize, session).reply?.result?.instructions?.includes('The skills and plugins in ~/.floqix are copies of the user'));

  // Then
  assert.deepEqual(told, [true, false]);
});

test('a session on a host that works on a task is told of both', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const session = { ...onTask(), onHost: true };

  // When
  const { reply } = send(initialize, session);

  // Then
  assert.match(reply?.result?.instructions ?? '', /\n\nThis session is remote: .*\n\nThis session works on a task /);
});

test("what Claude is told fits in the 2,048 characters that an older claude takes of a server's instructions", () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const session = { ...onTask(), onHost: true };

  // When
  const { reply } = send(initialize, session);

  // Then
  assert.ok((reply?.result?.instructions ?? '').length <= 2048, `${reply?.result?.instructions?.length} characters`);
});

test('a notification gets an empty answer, as claude waits for one', () => {
  // Given
  const notification = { jsonrpc: '2.0', method: 'notifications/initialized' };

  // When
  const { reply } = send(notification);

  // Then
  assert.deepEqual(reply, { jsonrpc: '2.0', result: {} });
});

test('a call of a tool goes to the tool, and Claude is told what it says', () => {
  // Given
  const call = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'report_artifact', arguments: { kind: 'commit', sha: '3f2a9c1' } } };

  // When
  const { reply, reported } = send(call);

  // Then
  const expected = {
    reply: { jsonrpc: '2.0', id: 7, result: { content: [{ type: 'text', text: 'Done: it is listed in the side panel beside the chat.' }] } },
    reported: [{ kind: 'commit', sha: '3f2a9c1' }],
  };
  assert.deepEqual({ reply, reported }, expected);
});

test("a tool's images follow its text, as MCP has them", (t) => {
  // Given
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'app-mcp-server-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'image.png');
  const png = Buffer.from('\x89PNG\r\n\x1a\nbeds', 'latin1');
  fs.writeFileSync(file, png);
  const server = new AppMcpServer(() => {}, { ...onNoTask(), tasks: new MockSavedTabs({ images: [{ name: 'beds.png', size: png.length, path: file }] }).savedTasks() });
  const message = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'get_task', arguments: { id: 'T-12' } } };

  // When
  // The server's own answer, which the test only reads.
  const reply = server.answer(message, AppMcpServer.NAME) as Reply;

  // Then
  const image = reply.result?.content?.[1];
  assert.deepEqual(image, { type: 'image', data: png.toString('base64'), mimeType: 'image/png' });
});

test('a session on a host reads the tasks as one on the local machine does', () => {
  // Given
  const call = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'list_tasks', arguments: {} } };

  // When
  const { reply } = send(call, { ...onNoTask(), onHost: true });

  // Then
  const text = 'ID: name | status | priority | project\nT-12: Water the tomatoes | In progress | High | Garden';
  assert.deepEqual(reply?.result, { content: [{ type: 'text', text }] });
});

test('a session on a host lists the sessions as one on the local machine does', () => {
  // Given
  const call = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'list_sessions', arguments: { project: 'Garden' } } };

  // When
  const { reply } = send(call, { ...onNoTask(), onHost: true });

  // Then
  const text = [
    "This session is S-2. 1 of the user's 2 sessions matches.",
    'ID: title | state | last message or answer | task',
    "Garden | the user's local machine\nS-3: Water the tomatoes | Not started yet | never | T-12",
  ].join('\n\n');
  assert.deepEqual(reply?.result, { content: [{ type: 'text', text }] });
});

test("what a tool can't do is an error to Claude, with what the tool says of it", () => {
  // Given
  const call = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'report_artifact', arguments: { kind: 'file' } } };

  // When
  const { reply } = send(call);

  // Then
  const expected = { content: [{ type: 'text', text: "kind must be 'commit', 'pull_request' or 'preview'." }], isError: true };
  assert.deepEqual(reply?.result, expected);
});

test("a call of a tool the server doesn't have is an error", () => {
  // Given
  const call = { jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'delete_everything', arguments: {} } };

  // When
  const { reply } = send(call);

  // Then
  assert.equal(reply?.error?.code, -32602);
});

test("a method the server doesn't know is an error", () => {
  // Given
  const request = { jsonrpc: '2.0', id: 9, method: 'resources/list' };

  // When
  const { reply } = send(request);

  // Then
  assert.equal(reply?.error?.code, -32601);
});

test("a message for a server the app doesn't run is an error, and calls no tool", () => {
  // Given
  const call = { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'report_artifact', arguments: { kind: 'commit', sha: 'abcdef0' } } };

  // When
  const { reply, reported } = send(call, onNoTask(), 'another');

  // Then
  assert.deepEqual({ code: reply?.error?.code, reported }, { code: -32601, reported: [] });
});

// What the tests read of claude's report of a server: how it is (status), and its tools, each
// by its name.
type ServerReport = { status?: string; tools?: { name?: string }[] };

// How claude says the app's server is, once it has connected to it, or couldn't: until then, it
// names no server or says it's still connecting, so it's asked again. Undefined when claude has
// ended, or takes longer than ANSWER_MS.
async function connected(claude: ClaudeClient) {
  const until = Date.now() + ANSWER_MS;
  while (Date.now() < until) {
    const servers = await claude.mcpServerStatus();
    if (!servers) return undefined;
    const server = servers.find(({ name }) => name === AppMcpServer.NAME);
    // claude's own report of a server, which the test only reads.
    if (server && server.status !== 'pending') return server as ServerReport;
    await sleep(250);
  }
  return undefined;
}

test('claude connects to the server and lists its tools, without calling the model', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const server = new AppMcpServer(() => {}, onTask());
  // --strict-mcp-config keeps claude from starting the MCP servers in this
  // machine's own settings, which the test has no business with.
  const claude = new TestClaudeProcess(['--strict-mcp-config', ...server.args()], undefined, { mcpMessage: (message, name) => server.answer(message, name) });
  t.after(() => claude.stop());

  // When
  await claude.client.initializationResult();
  const status = await connected(claude.client);

  // Then
  assert.deepEqual({ status: status?.status, tools: status?.tools?.map((tool) => tool.name) }, { status: 'connected', tools: ['report_artifact', 'list_sessions', 'read_session', 'request_access', 'list_tasks', 'get_task', 'set_task_status', 'create_task', 'update_task', 'delete_tasks'] });
});
