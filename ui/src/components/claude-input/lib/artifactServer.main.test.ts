// Tests for the app's own MCP server, whose tool Claude calls to report a commit it made
// or a pull request it opened (artifactServer.main.ts), and for claude taking it as a
// server the app runs. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Artifact } from '../../../lib/bridge.ts';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import { ArtifactServer } from './artifactServer.main.ts';
import type { JsonRpcMessage } from './interfaces/JsonRpcMessage.main.ts';

// How long claude has to connect to the server and say so, as it reads its settings
// first.
const ANSWER_MS = 45_000;

// What the tests read of the app's answer to claude: the server's answer in JSON-RPC
// (mcp_response), inside claude's control_response.
type Answer = {
  type?: string;
  response?: {
    subtype?: string;
    request_id?: string;
    response?: {
      mcp_response?: {
        jsonrpc?: string;
        id?: string | number | null;
        result?: {
          protocolVersion?: string;
          capabilities?: { tools?: object };
          serverInfo?: { name?: string; version?: string };
          tools?: { name?: string; inputSchema?: { required?: string[] } }[];
          content?: { type?: string; text?: string }[];
          isError?: boolean;
        };
        error?: { code?: number; message?: string };
      };
    };
  };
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

// The server's answer to message, sent to it under the name server, as the test reads
// it, with the artifacts the tool handed on.
function ask(message: JsonRpcMessage, server = ArtifactServer.NAME) {
  const reported: Artifact[] = [];
  const line = ArtifactServer.answer('request-1', { subtype: 'mcp_message', server_name: server, message }, (artifact) =>
    reported.push(artifact),
  );
  assert.ok(line.endsWith('\n'), 'the answer is one line');
  // The app's own line, which the test only reads.
  const answer = JSON.parse(line) as Answer;
  assert.equal(answer.type, 'control_response');
  assert.equal(answer.response?.subtype, 'success');
  assert.equal(answer.response?.request_id, 'request-1');
  return { reply: answer.response?.response?.mcp_response, reported };
}

// A call of the tool with args, as claude makes it when Claude calls the tool.
function report(args: unknown) {
  return ask({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: ArtifactServer.TOOL, arguments: args } });
}

test("claude starts with the server as one the app runs, and Claude knows its tool by the server's name", () => {
  assert.deepEqual(ArtifactServer.args(), ['--mcp-config', '{"mcpServers":{"floqix":{"type":"sdk","name":"floqix"}}}']);
  assert.equal(ArtifactServer.TOOL_NAME, 'mcp__floqix__report_artifact');
});

test('only an MCP message is for the server', () => {
  assert.ok(ArtifactServer.handles({ subtype: 'mcp_message' }));
  assert.ok(!ArtifactServer.handles({ subtype: 'can_use_tool' }));
  assert.ok(!ArtifactServer.handles(undefined));
});

test('it says who it is, that it has tools, and speaks the version of MCP claude asks for', () => {
  const { reply } = ask({ jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-11-25' } });
  assert.equal(reply?.id, 0);
  assert.equal(reply?.result?.protocolVersion, '2025-11-25');
  assert.deepEqual(reply?.result?.capabilities, { tools: {} });
  assert.equal(reply?.result?.serverInfo?.name, 'floqix');

  const unsaid = ask({ jsonrpc: '2.0', id: 0, method: 'initialize' }).reply;
  assert.equal(unsaid?.result?.protocolVersion, '2025-06-18');
});

test('it lists its one tool, whose schema requires only the kind', () => {
  const { reply } = ask({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  const tools = reply?.result?.tools ?? [];
  assert.deepEqual(
    tools.map((tool) => tool.name),
    ['report_artifact'],
  );
  assert.deepEqual(tools[0]?.inputSchema?.required, ['kind']);
});

test('a notification gets an empty answer, as claude waits for one', () => {
  const { reply } = ask({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.deepEqual(reply, { jsonrpc: '2.0', result: {} });
});

test('a ping gets an empty result', () => {
  const { reply } = ask({ jsonrpc: '2.0', id: 3, method: 'ping' });
  assert.deepEqual(reply, { jsonrpc: '2.0', id: 3, result: {} });
});

test('a commit Claude reports is handed on, its hash in lower case and its title on one line', () => {
  const { reply, reported } = report({
    kind: 'commit',
    sha: ' 3F2A9C1 ',
    title: 'Send people back where they were after signing in\n\nThe redirect lost the page.',
    branch: 'fix-sign-in-redirect',
    url: 'https://example.com/not-for-a-commit',
  });
  assert.deepEqual(reported, [
    { kind: 'commit', sha: '3f2a9c1', title: 'Send people back where they were after signing in', branch: 'fix-sign-in-redirect' },
  ]);
  assert.equal(reply?.id, 7);
  assert.equal(reply?.result?.isError, undefined);
  assert.equal(reply?.result?.content?.[0]?.text, 'Done: it shows in the side panel beside the chat.');
});

test("a pull request Claude reports is handed on, with its number read from its address", () => {
  const github = report({
    kind: 'pull_request',
    url: 'https://github.com/owner/repo/pull/128',
    title: 'Send people back where they were after signing in',
    branch: 'fix-sign-in-redirect',
    base: 'main',
    draft: false,
  }).reported;
  assert.deepEqual(github, [
    {
      kind: 'pull_request',
      url: 'https://github.com/owner/repo/pull/128',
      number: 128,
      title: 'Send people back where they were after signing in',
      branch: 'fix-sign-in-redirect',
      base: 'main',
      draft: false,
    },
  ]);

  const numbers = [
    ['https://gitlab.com/group/project/-/merge_requests/7', 7],
    ['https://bitbucket.org/team/repo/pull-requests/12/overview', 12],
    ['https://dev.azure.com/org/project/_git/repo/pullrequest/31', 31],
    ['https://example.com/review/abc', undefined],
  ] as const;
  for (const [url, number] of numbers) {
    const [artifact] = report({ kind: 'pull_request', url }).reported;
    assert.equal(artifact?.kind === 'pull_request' ? artifact.number : 'not a pull request', number, url);
  }
});

test('a long title is cut short with an ellipsis, an emoji counting as one character', () => {
  const [artifact] = report({ kind: 'commit', sha: 'abcdef0', title: `${'🙂'.repeat(299)}xy` }).reported;
  assert.equal(artifact?.title, `${'🙂'.repeat(299)}…`);
});

test("a folder is kept when it's a whole path, as Linux, macOS or Windows writes one", () => {
  for (const folder of ['/workspace/project', 'C:\\Users\\me\\project', '\\\\server\\share\\project']) {
    assert.equal(report({ kind: 'commit', sha: 'abcdef0', folder }).reported[0]?.folder, folder);
  }
});

test("what's wrong with a report goes back to Claude to fix, and nothing is handed on", () => {
  const wrong = [
    ['no kind', { sha: 'abcdef0' }, "kind must be 'commit' or 'pull_request'."],
    ['another kind', { kind: 'file', sha: 'abcdef0' }, "kind must be 'commit' or 'pull_request'."],
    ['not an object', 'commit abcdef0', 'Report what you made as an object, with its kind.'],
    ['a commit with no hash', { kind: 'commit', title: 'Fix it' }, /^A commit needs its sha/],
    ['a hash too short', { kind: 'commit', sha: 'abc12' }, /^A commit needs its sha/],
    ['a hash that is not one', { kind: 'commit', sha: 'HEAD~1' }, /^A commit needs its sha/],
    ['a pull request with no address', { kind: 'pull_request', title: 'Fix it' }, /^A pull request needs its url/],
    ['an address that is not the web', { kind: 'pull_request', url: 'file:///etc/passwd' }, /^A pull request needs its url/],
    ['a number for an address', { kind: 'pull_request', url: '128' }, /^A pull request needs its url/],
    ['a folder that is not a whole path', { kind: 'commit', sha: 'abcdef0', folder: 'project' }, /^folder must be/],
  ] as const;
  for (const [what, args, message] of wrong) {
    const { reply, reported } = report(args);
    assert.deepEqual(reported, [], what);
    assert.equal(reply?.result?.isError, true, what);
    const text = reply?.result?.content?.[0]?.text ?? '';
    if (typeof message === 'string') assert.equal(text, message, what);
    else assert.match(text, message, what);
  }
});

test("a call of a tool the server doesn't have, or a method it doesn't know, is an error", () => {
  const tool = ask({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'delete_everything', arguments: {} } });
  assert.equal(tool.reply?.error?.code, -32602);
  assert.equal(tool.reply?.id, 8);

  const method = ask({ jsonrpc: '2.0', id: 9, method: 'resources/list' });
  assert.equal(method.reply?.error?.code, -32601);
});

test("a message for a server the app doesn't run is an error, and calls no tool", () => {
  const { reply, reported } = ask(
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: ArtifactServer.TOOL, arguments: { kind: 'commit', sha: 'abcdef0' } } },
    'another',
  );
  assert.equal(reply?.error?.code, -32601);
  assert.deepEqual(reported, []);
});

test('claude connects to the server and lists its tool, without calling the model', { timeout: 90_000 }, async (t) => {
  // --strict-mcp-config keeps claude from starting the MCP servers of this computer's
  // own settings, which the test has no business with.
  const child = ClaudeCommand.spawn([
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    '--strict-mcp-config',
    ...ArtifactServer.args(),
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

  const methods: string[] = [];
  let timer: NodeJS.Timeout | undefined;
  // Asks claude which MCP servers it has, and how each is.
  function askStatus() {
    child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'status', request: { subtype: 'mcp_status' } })}\n`);
  }
  const status = new Promise<Printed>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`claude didn't connect to the server; it asked ${methods.join(', ') || 'nothing'}`)), ANSWER_MS);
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
        if (printed.type === 'control_request' && typeof printed.request_id === 'string' && ArtifactServer.handles(printed.request)) {
          methods.push(String(printed.request.message?.method));
          child.stdin.write(ArtifactServer.answer(printed.request_id, printed.request, () => {}));
          // claude lists the tools as the server starts, and says it's connected a little
          // after: until then, the status names no server, so it's asked again.
          if (printed.request.message?.method === 'tools/list') askStatus();
        } else if (printed.type === 'control_response' && printed.response?.request_id === 'status') {
          const servers = printed.response.response?.mcpServers ?? [];
          if (servers.some((each) => each.name === ArtifactServer.NAME && each.status !== 'pending')) resolve(printed);
          else setTimeout(askStatus, 250);
        }
      }
    });
  });
  child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'start', request: { subtype: 'initialize' } })}\n`);
  try {
    const server = (await status).response?.response?.mcpServers?.find((each) => each.name === ArtifactServer.NAME);
    assert.equal(server?.status, 'connected');
    assert.deepEqual(
      server?.tools?.map((tool) => tool.name),
      [ArtifactServer.TOOL],
    );
    assert.ok(methods.includes('initialize'), 'claude asked the server who it is');
  } finally {
    clearTimeout(timer);
    child.kill();
    await exited;
  }
});
