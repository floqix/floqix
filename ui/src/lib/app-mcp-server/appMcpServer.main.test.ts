// Tests for the app's own MCP server (appMcpServer.main.ts), and for claude taking it as a
// server the app runs. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { Artifact } from '../bridge.ts';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import type { JsonRpcMessage } from './interfaces/JsonRpcMessage.main.ts';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import { AppMcpServer } from './appMcpServer.main.ts';

// How long claude has to connect to the server and say so, as it reads its settings
// first.
const ANSWER_MS = 45_000;

// What the tests read of the server's answer to a message, in JSON-RPC, inside claude's
// control_response (mcp_response).
type Reply = {
  jsonrpc?: string;
  id?: string | number | null;
  result?: {
    protocolVersion?: string;
    instructions?: string;
    tools?: { name?: string; _meta?: object }[];
    content?: { type?: string; text?: string }[];
    isError?: boolean;
  };
  error?: { code?: number; message?: string };
};

// What claude prints that the last test reads: an MCP message it hands the app, and the
// answer to the app's mcp_status request, with the servers and their tools.
type Printed = {
  type?: string;
  request_id?: string;
  request?: { subtype?: string; server_name?: string; message?: JsonRpcMessage };
  response?: {
    request_id?: string;
    response?: { mcpServers?: { name?: string; status?: string; tools?: { name?: string }[] }[] };
  };
};

// What the server is given for a session: what every one has, with no task written down
// (noTasks); all of the tasks too, in one that works on none (anyTask); and the one it works
// on too, in one that works on a task (onTask).
function noTasks() {
  const saved = new MockSavedTabs();
  return { tabId: MockSavedTabs.ON_NO_TASK, sessions: saved.allSessions(), access: saved.projectAccess() };
}
function anyTask() {
  return { ...noTasks(), tasks: new MockSavedTabs().savedTasks() };
}
function onTask() {
  const saved = new MockSavedTabs();
  return { tabId: MockSavedTabs.ON_TASK, sessions: saved.allSessions(), access: saved.projectAccess(), tasks: saved.savedTasks(), task: saved.sessionTask() };
}

// The answer to message, sent under the name server, from the server of session, or of one
// with no task written down, as claude would read it, with the artifacts it handed on.
function send(message: JsonRpcMessage, session: ConstructorParameters<typeof AppMcpServer>[1] = noTasks(), server = AppMcpServer.NAME) {
  const reported: Artifact[] = [];
  const line = new AppMcpServer((artifact) => reported.push(artifact), session).answer('request-1', { subtype: 'mcp_message', server_name: server, message });
  // The app's own line, which the test only reads.
  const answer = JSON.parse(line) as { response?: { response?: { mcp_response?: Reply } } };
  return { reply: answer.response?.response?.mcp_response, reported };
}

test('claude starts with the server declared as one the app runs, whose calls time out after ten seconds, and its tools allowed but for the one that asks you', () => {
  // Given
  const server = new AppMcpServer(() => {}, noTasks());

  // When
  const args = server.args();

  // Then
  const config = '{"mcpServers":{"floqix":{"type":"sdk","name":"floqix","timeout":10000}}}';
  assert.deepEqual(args, ['--mcp-config', config, '--allowedTools', 'mcp__floqix__report_artifact', 'mcp__floqix__list_sessions', 'mcp__floqix__read_session']);
});

test('the tools for the tasks are allowed too, once there are tasks', () => {
  // Given
  const server = new AppMcpServer(() => {}, anyTask());

  // When
  const args = server.args();

  // Then
  const allowed = ['report_artifact', 'list_sessions', 'read_session', 'list_tasks', 'get_task', 'set_task_status'].map((name) => `mcp__floqix__${name}`);
  assert.deepEqual(args.slice(args.indexOf('--allowedTools')), ['--allowedTools', ...allowed]);
});

test("only the server's own tool that needs your permission each time says what the chat asks you", () => {
  // Given
  const server = new AppMcpServer(() => {}, onTask());
  const names = ['mcp__floqix__request_access', 'mcp__floqix__read_session', 'request_access', 'mcp__other__request_access', undefined];

  // When
  const tools = names.map((name) => server.toolThatAsks(name)?.name);

  // Then
  assert.deepEqual(tools, ['request_access', undefined, undefined, undefined, undefined]);
});

test('only an MCP message is for the server', () => {
  // Given
  const requests = [{ subtype: 'mcp_message' }, { subtype: 'can_use_tool' }, undefined];

  // When
  const handled = requests.map((request) => AppMcpServer.handles(request));

  // Then
  assert.deepEqual(handled, [true, false, false]);
});

test("the answer is one line of claude's control_response, with the request's ID", () => {
  // Given
  const server = new AppMcpServer(() => {}, noTasks());
  const ping = { subtype: 'mcp_message' as const, server_name: AppMcpServer.NAME, message: { jsonrpc: '2.0', id: 3, method: 'ping' } };

  // When
  const line = server.answer('request-9', ping);

  // Then
  assert.equal(
    line,
    '{"type":"control_response","response":{"subtype":"success","request_id":"request-9","response":{"mcp_response":{"jsonrpc":"2.0","id":3,"result":{}}}}}\n',
  );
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

test('it lists its tools, with only report_artifact loaded from the start, with no task written down', () => {
  // Given
  const list = { jsonrpc: '2.0', id: 1, method: 'tools/list' };

  // When
  const { reply } = send(list);

  // Then
  const tools = (reply?.result?.tools ?? []).map((tool) => ({ name: tool.name, meta: tool._meta }));
  assert.deepEqual(tools, [
    { name: 'report_artifact', meta: { 'anthropic/alwaysLoad': true } },
    { name: 'list_sessions', meta: undefined },
    { name: 'read_session', meta: undefined },
    { name: 'request_access', meta: { 'anthropic/requiresUserInteraction': true } },
  ]);
});

test('it lists the tools for the tasks too, loaded from the start, once there are tasks', () => {
  // Given
  const list = { jsonrpc: '2.0', id: 1, method: 'tools/list' };
  const session = anyTask();

  // When
  const { reply } = send(list, session);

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
  const session = { ...noTasks(), onHost: true };

  // When
  const { reply } = send(initialize, session);

  // Then
  assert.match(reply?.result?.instructions ?? '', /\n\nThis session is remote: .* may have no terminal there .* run commands yourself /);
});

test('only the Claude of a session on a host is told that a tool times out while the app is closed, as no other goes on then', () => {
  // Given
  const initialize = { jsonrpc: '2.0', id: 0, method: 'initialize' };
  const sessions = [{ ...noTasks(), onHost: true }, noTasks()];

  // When
  const told = sessions.map((session) => send(initialize, session).reply?.result?.instructions?.includes('times out, the app is closed or out of reach: go on without it.'));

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
  const server = new AppMcpServer(() => {}, { ...noTasks(), tasks: new MockSavedTabs({ images: [{ name: 'beds.png', size: png.length, path: file }] }).savedTasks() });
  const message = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'get_task', arguments: { id: 'T-12' } } };

  // When
  const answer = JSON.parse(server.answer('request-1', { subtype: 'mcp_message', server_name: AppMcpServer.NAME, message }));

  // Then
  const [, image] = answer.response.response.mcp_response.result.content;
  assert.deepEqual(image, { type: 'image', data: png.toString('base64'), mimeType: 'image/png' });
});

test('a session on a host reads the tasks as one on the local machine does', () => {
  // Given
  const call = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'list_tasks', arguments: {} } };

  // When
  const { reply } = send(call, { ...anyTask(), onHost: true });

  // Then
  const text = 'ID: name | status | priority | project\nT-12: Water the tomatoes | In progress | High | Garden';
  assert.deepEqual(reply?.result, { content: [{ type: 'text', text }] });
});

test('a session on a host lists the sessions as one on the local machine does', () => {
  // Given
  const call = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'list_sessions', arguments: { project: 'Garden' } } };

  // When
  const { reply } = send(call, { ...noTasks(), onHost: true });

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
  const { reply, reported } = send(call, noTasks(), 'another');

  // Then
  assert.deepEqual({ code: reply?.error?.code, reported }, { code: -32601, reported: [] });
});

test('claude connects to the server and lists its tools, without calling the model', { timeout: 90_000 }, async (t) => {
  // Given
  const server = new AppMcpServer(() => {}, onTask());
  // --strict-mcp-config keeps claude from starting the MCP servers in this
  // machine's own settings, which the test has no business with.
  const child = ClaudeCommand.spawn([
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--strict-mcp-config',
    ...server.args(),
  ]);
  const exited = new Promise((resolve) => child.on('close', resolve));
  child.stdin.on('error', () => {});
  const missing = await new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'ENOENT'));
    child.on('spawn', () => resolve(false));
  });
  if (missing) {
    t.skip('claude is not installed');
    return;
  }
  let timer: NodeJS.Timeout | undefined;
  // Ended before the test does, as Windows won't delete a folder claude still works in.
  t.after(async () => {
    clearTimeout(timer);
    child.kill();
    await exited;
  });
  // Asks claude which MCP servers it has, and how each is.
  function askStatus() {
    child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'status', request: { subtype: 'mcp_status' } })}\n`);
  }
  const status = new Promise<Printed>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error("claude didn't connect to the server")), ANSWER_MS);
    child.on('close', () => reject(new Error('claude ended before it connected to the server')));
    let partial = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      const lines = (partial + chunk).split('\n');
      partial = lines.pop() ?? '';
      for (const line of lines) {
        let printed: Printed;
        try {
          // A line of JSON from claude, which the test only reads.
          printed = JSON.parse(line) as Printed;
        } catch {
          continue;
        }
        if (printed.type === 'control_request' && typeof printed.request_id === 'string' && AppMcpServer.handles(printed.request)) {
          child.stdin.write(server.answer(printed.request_id, printed.request));
          // claude lists the tools as the server starts, and says it's connected a little
          // after: until then, the status names no server, so it's asked again.
          if (printed.request.message?.method === 'tools/list') askStatus();
        } else if (printed.type === 'control_response' && printed.response?.request_id === 'status') {
          const servers = printed.response.response?.mcpServers ?? [];
          if (servers.some((each) => each.name === AppMcpServer.NAME && each.status !== 'pending')) resolve(printed);
          else setTimeout(askStatus, 250);
        }
      }
    });
  });

  // When
  child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'start', request: { subtype: 'initialize' } })}\n`);
  const connected = (await status).response?.response?.mcpServers?.find((each) => each.name === AppMcpServer.NAME);

  // Then
  assert.deepEqual({ status: connected?.status, tools: connected?.tools?.map((tool) => tool.name) }, { status: 'connected', tools: ['report_artifact', 'list_sessions', 'read_session', 'request_access', 'list_tasks', 'get_task', 'set_task_status'] });
});
