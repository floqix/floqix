// Tests for the app's own MCP server (appMcpServer.main.ts), and for claude taking it as a
// server the app runs. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { Artifact } from '../bridge.ts';
import { ClaudeCommand } from '../../components/claude-input/claudeCommand.main.ts';
import type { JsonRpcMessage } from '../interfaces/JsonRpcMessage.main.ts';
import { MockSavedTabs } from '../mockSavedTabs.main.ts';
import type { SessionTask } from '../sessionTask.main.ts';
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

// The answer to message, sent under the name server, from the server of a session that
// works on task, or on none, as claude would read it, with the artifacts it handed on.
function send(message: JsonRpcMessage, { server = AppMcpServer.NAME, task, onHost }: { server?: string; task?: SessionTask; onHost?: boolean } = {}) {
  const reported: Artifact[] = [];
  const line = new AppMcpServer((artifact) => reported.push(artifact), { task, onHost }).answer('request-1', { subtype: 'mcp_message', server_name: server, message });
  // The app's own line, which the test only reads.
  const answer = JSON.parse(line) as { response?: { response?: { mcp_response?: Reply } } };
  return { reply: answer.response?.response?.mcp_response, reported };
}

test('claude starts with the server declared as one the app runs, and its tool allowed', () => {
  // Given
  const server = new AppMcpServer(() => {});

  // When
  const args = server.args();

  // Then
  assert.deepEqual(args, ['--mcp-config', '{"mcpServers":{"floqix":{"type":"sdk","name":"floqix"}}}', '--allowedTools', 'mcp__floqix__report_artifact']);
});

test('the tools for a task are allowed too, in a session that works on one', () => {
  // Given
  const server = new AppMcpServer(() => {}, { task: new MockSavedTabs().sessionTask() });

  // When
  const args = server.args();

  // Then
  assert.deepEqual(args.slice(args.indexOf('--allowedTools')), ['--allowedTools', 'mcp__floqix__report_artifact', 'mcp__floqix__get_task', 'mcp__floqix__set_task_status']);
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
  const server = new AppMcpServer(() => {});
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
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-11-25' } });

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
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' });

  // Then
  assert.equal(reply?.result?.protocolVersion, '2025-06-18');
});

test('it lists its tool, loaded from the start', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 1, method: 'tools/list' });

  // Then
  const tools = (reply?.result?.tools ?? []).map((tool) => ({ name: tool.name, meta: tool._meta }));
  assert.deepEqual(tools, [{ name: 'report_artifact', meta: { 'anthropic/alwaysLoad': true } }]);
});

test('it lists the tools for a task too, loaded from the start, in a session that works on one', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { task: new MockSavedTabs().sessionTask() });

  // Then
  const tools = (reply?.result?.tools ?? []).map((tool) => ({ name: tool.name, meta: tool._meta }));
  const meta = { 'anthropic/alwaysLoad': true };
  assert.deepEqual(tools, [
    { name: 'report_artifact', meta },
    { name: 'get_task', meta },
    { name: 'set_task_status', meta },
  ]);
});

test("every session's Claude is told from the start to ask you with a question when something has to keep running in the background", () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' });

  // Then
  assert.match(reply?.result?.instructions ?? '', /^Floqix, the app you run in, tells the user when you end a turn, but not while .* in the background is still running.* ask with AskUserQuestion/);
});

test("the Claude of a session on a task is told that it works on one too, and to keep the task's status true", () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' }, { task: new MockSavedTabs().sessionTask() });

  // Then
  assert.match(reply?.result?.instructions ?? '', /ask with AskUserQuestion.*\n\nThis session works on a task from the user's Tasks page in Floqix.* keep the status true: call set_task_status /);
});

test('the Claude of a session on a host is told to run commands itself, as you may have no terminal there', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' }, { onHost: true });

  // Then
  assert.match(reply?.result?.instructions ?? '', /ask with AskUserQuestion.*\n\nThis session is remote: .* may have no terminal there .* run commands yourself /);
});

test('a session on a host that works on a task is told of both', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' }, { task: new MockSavedTabs().sessionTask(), onHost: true });

  // Then
  assert.match(reply?.result?.instructions ?? '', /\n\nThis session is remote: .*\n\nThis session works on a task /);
});

test("what Claude is told fits in the 2,048 characters claude takes of a server's instructions", () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' }, { task: new MockSavedTabs().sessionTask(), onHost: true });

  // Then
  assert.ok((reply?.result?.instructions ?? '').length <= 2048, `${reply?.result?.instructions?.length} characters`);
});

test('a notification gets an empty answer, as claude waits for one', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', method: 'notifications/initialized' });

  // Then
  assert.deepEqual(reply, { jsonrpc: '2.0', result: {} });
});

test('a call of a tool goes to the tool, and Claude is told what it says', () => {
  // When
  const { reply, reported } = send({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'report_artifact', arguments: { kind: 'commit', sha: '3f2a9c1' } } });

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
  const server = new AppMcpServer(() => {}, { task: new MockSavedTabs({ images: [{ name: 'beds.png', size: png.length, path: file }] }).sessionTask() });
  const message = { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'get_task', arguments: {} } };

  // When
  const answer = JSON.parse(server.answer('request-1', { subtype: 'mcp_message', server_name: AppMcpServer.NAME, message }));

  // Then
  const [, image] = answer.response.response.mcp_response.result.content;
  assert.deepEqual(image, { type: 'image', data: png.toString('base64'), mimeType: 'image/png' });
});

test("what a tool can't do is an error to Claude, with what the tool says of it", () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'report_artifact', arguments: { kind: 'file' } } });

  // Then
  const expected = { content: [{ type: 'text', text: "kind must be 'commit', 'pull_request' or 'preview'." }], isError: true };
  assert.deepEqual(reply?.result, expected);
});

test("a call of a tool the server doesn't have is an error", () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'delete_everything', arguments: {} } });

  // Then
  assert.equal(reply?.error?.code, -32602);
});

test("a method the server doesn't know is an error", () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 9, method: 'resources/list' });

  // Then
  assert.equal(reply?.error?.code, -32601);
});

test("a message for a server the app doesn't run is an error, and calls no tool", () => {
  // Given
  const call = { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'report_artifact', arguments: { kind: 'commit', sha: 'abcdef0' } } };

  // When
  const { reply, reported } = send(call, { server: 'another' });

  // Then
  assert.deepEqual({ code: reply?.error?.code, reported }, { code: -32601, reported: [] });
});

test('claude connects to the server and lists its tools, without calling the model', { timeout: 90_000 }, async (t) => {
  // Given
  const server = new AppMcpServer(() => {}, { task: new MockSavedTabs().sessionTask() });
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
  assert.deepEqual({ status: connected?.status, tools: connected?.tools?.map((tool) => tool.name) }, { status: 'connected', tools: ['report_artifact', 'get_task', 'set_task_status'] });
});
