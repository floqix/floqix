// Tests for the app's own MCP server, whose tool Claude calls to report a commit it made,
// a pull request it opened or a page it made for you to look at (artifactServer.main.ts),
// and for claude taking it as a server the app runs. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Artifact } from './bridge.ts';
import { ClaudeCommand } from '../components/claude-input/claudeCommand.main.ts';
import { ArtifactServer } from './artifactServer.main.ts';
import type { JsonRpcMessage } from './interfaces/JsonRpcMessage.main.ts';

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
    tools?: { name?: string; inputSchema?: { required?: string[] }; _meta?: object }[];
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

// The server's answer to message, sent to it under the name server, as claude would read
// it, with the artifacts the tool handed on.
function send(message: JsonRpcMessage, server = ArtifactServer.NAME) {
  const reported: Artifact[] = [];
  const line = ArtifactServer.answer('request-1', { subtype: 'mcp_message', server_name: server, message }, (artifact) =>
    reported.push(artifact),
  );
  // The app's own line, which the test only reads.
  const answer = JSON.parse(line) as { response?: { response?: { mcp_response?: Reply } } };
  return { reply: answer.response?.response?.mcp_response, reported };
}

// A call of the tool with args, as claude makes it when Claude calls the tool.
function report(args: unknown) {
  return send({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: ArtifactServer.TOOL, arguments: args } });
}

// What Claude is told of a preview without a page's file as a whole path.
const NO_FILE =
  "A preview needs its file: the page's HTML file, ending in .html or .htm, as a whole path, such as /home/me/project/mockups/pricing.html.";

// The reports Claude could get wrong, each with what it's told back.
const WRONG = [
  [{ sha: 'abcdef0' }, "kind must be 'commit', 'pull_request' or 'preview'."],
  [{ kind: 'file', sha: 'abcdef0' }, "kind must be 'commit', 'pull_request' or 'preview'."],
  ['commit abcdef0', 'Report what you made as an object, with its kind.'],
  [{ kind: 'commit', title: 'Fix it' }, 'A commit needs its sha: its hash, as git printed it, in full or its first 7 characters or more, such as 3f2a9c1.'],
  [{ kind: 'commit', sha: 'abc12' }, 'A commit needs its sha: its hash, as git printed it, in full or its first 7 characters or more, such as 3f2a9c1.'],
  [{ kind: 'commit', sha: 'HEAD~1' }, 'A commit needs its sha: its hash, as git printed it, in full or its first 7 characters or more, such as 3f2a9c1.'],
  [{ kind: 'pull_request', title: 'Fix it' }, 'A pull request needs its url: its web address, as gh printed it, such as https://github.com/owner/repo/pull/42.'],
  [{ kind: 'pull_request', url: 'file:///etc/passwd' }, 'A pull request needs its url: its web address, as gh printed it, such as https://github.com/owner/repo/pull/42.'],
  [{ kind: 'pull_request', url: '128' }, 'A pull request needs its url: its web address, as gh printed it, such as https://github.com/owner/repo/pull/42.'],
  [{ kind: 'commit', sha: 'abcdef0', folder: 'project' }, "folder must be the repository's folder as a whole path, such as /home/me/project."],
  [{ kind: 'preview', title: 'Pricing page' }, NO_FILE],
  [{ kind: 'preview', file: 'mockups/pricing.html' }, NO_FILE],
  [{ kind: 'preview', file: '/home/me/project/mockups/pricing.md' }, NO_FILE],
  [{ kind: 'preview', file: '/home/me/project/mock\u0007ups/pricing.html' }, NO_FILE],
] as const;

test('claude starts with the server declared as one the app runs, and its tool allowed', () => {
  // When
  const args = ArtifactServer.args();

  // Then
  assert.deepEqual(args, ['--mcp-config', '{"mcpServers":{"floqix":{"type":"sdk","name":"floqix"}}}', '--allowedTools', 'mcp__floqix__report_artifact']);
});

test("Claude knows the tool by the server's name and its own", () => {
  // When
  const name = ArtifactServer.TOOL_NAME;

  // Then
  assert.equal(name, 'mcp__floqix__report_artifact');
});

test('only an MCP message is for the server', () => {
  // Given
  const requests = [{ subtype: 'mcp_message' }, { subtype: 'can_use_tool' }, undefined];

  // When
  const handled = requests.map((request) => ArtifactServer.handles(request));

  // Then
  assert.deepEqual(handled, [true, false, false]);
});

test("the answer is one line of claude's control_response, with the request's ID", () => {
  // Given
  const ping = { subtype: 'mcp_message' as const, server_name: ArtifactServer.NAME, message: { jsonrpc: '2.0', id: 3, method: 'ping' } };

  // When
  const line = ArtifactServer.answer('request-9', ping, () => {});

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
  const expected = {
    jsonrpc: '2.0',
    id: 0,
    result: { protocolVersion: '2025-11-25', capabilities: { tools: {} }, serverInfo: { name: 'floqix', version: '1.0.0' } },
  };
  assert.deepEqual(reply, expected);
});

test('it speaks a version of MCP of its own when claude names none', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 0, method: 'initialize' });

  // Then
  assert.equal(reply?.result?.protocolVersion, '2025-06-18');
});

test('it lists its one tool, loaded from the start, whose schema requires only the kind', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', id: 1, method: 'tools/list' });

  // Then
  const tools = (reply?.result?.tools ?? []).map((tool) => ({ name: tool.name, required: tool.inputSchema?.required, meta: tool._meta }));
  assert.deepEqual(tools, [{ name: 'report_artifact', required: ['kind'], meta: { 'anthropic/alwaysLoad': true } }]);
});

test('a notification gets an empty answer, as claude waits for one', () => {
  // When
  const { reply } = send({ jsonrpc: '2.0', method: 'notifications/initialized' });

  // Then
  assert.deepEqual(reply, { jsonrpc: '2.0', result: {} });
});

test('a commit Claude reports is handed on, its hash in lower case and its title on one line', () => {
  // When
  const { reported } = report({
    kind: 'commit',
    sha: ' 3F2A9C1 ',
    title: 'Send people back where they were after signing in\n\nThe redirect lost the page.',
    branch: 'fix-sign-in-redirect',
    url: 'https://example.com/not-for-a-commit',
  });

  // Then
  const expected = [{ kind: 'commit', sha: '3f2a9c1', title: 'Send people back where they were after signing in', branch: 'fix-sign-in-redirect' }];
  assert.deepEqual(reported, expected);
});

test('Claude is told that what it reported shows in the side panel', () => {
  // When
  const { reply } = report({ kind: 'commit', sha: '3f2a9c1' });

  // Then
  assert.deepEqual(reply, { jsonrpc: '2.0', id: 7, result: { content: [{ type: 'text', text: 'Done: it shows in the side panel beside the chat.' }] } });
});

test('a pull request Claude reports is handed on, with its number read from its address', () => {
  // When
  const { reported } = report({
    kind: 'pull_request',
    url: 'https://github.com/owner/repo/pull/128',
    title: 'Send people back where they were after signing in',
    branch: 'fix-sign-in-redirect',
    base: 'main',
    draft: false,
  });

  // Then
  const expected = [
    {
      kind: 'pull_request',
      url: 'https://github.com/owner/repo/pull/128',
      number: 128,
      title: 'Send people back where they were after signing in',
      branch: 'fix-sign-in-redirect',
      base: 'main',
      draft: false,
    },
  ];
  assert.deepEqual(reported, expected);
});

test("a pull request's number is read from GitLab's, Bitbucket's and Azure DevOps' addresses, and from none that has none", () => {
  // Given
  const urls = [
    'https://gitlab.com/group/project/-/merge_requests/7',
    'https://bitbucket.org/team/repo/pull-requests/12/overview',
    'https://dev.azure.com/org/project/_git/repo/pullrequest/31',
    'https://example.com/review/abc',
  ];

  // When
  const numbers = urls.map((url) => {
    const [artifact] = report({ kind: 'pull_request', url }).reported;
    return artifact?.kind === 'pull_request' ? artifact.number : 'not a pull request';
  });

  // Then
  assert.deepEqual(numbers, [7, 12, 31, undefined]);
});

test('a long title is cut short with an ellipsis, an emoji counting as one character', () => {
  // When
  const [artifact] = report({ kind: 'commit', sha: 'abcdef0', title: `${'🙂'.repeat(299)}xy` }).reported;

  // Then
  assert.equal(artifact?.title, `${'🙂'.repeat(299)}…`);
});

test("a folder is kept when it's a whole path, as Linux, macOS or Windows writes one", () => {
  // Given
  const folders = ['/workspace/project', 'C:\\Users\\me\\project', '\\\\server\\share\\project'];

  // When
  const kept = folders.map((folder) => {
    const [artifact] = report({ kind: 'commit', sha: 'abcdef0', folder }).reported;
    return artifact?.kind === 'commit' ? artifact.folder : undefined;
  });

  // Then
  assert.deepEqual(kept, folders);
});

test('a preview Claude reports is handed on, with its file and its title on one line, and nothing that goes with other kinds', () => {
  // When
  const { reported } = report({
    kind: 'preview',
    file: ' /home/me/project/mockups/pricing.html ',
    title: 'Pricing page, three layouts\n\nCards, a table and one plan.',
    sha: '3f2a9c1',
    branch: 'pricing',
    folder: '/home/me/project',
  });

  // Then
  const expected = [{ kind: 'preview', file: '/home/me/project/mockups/pricing.html', title: 'Pricing page, three layouts' }];
  assert.deepEqual(reported, expected);
});

test("a preview's file is kept when it's a whole path to a page, as Linux, macOS or Windows writes one, ending in .html or .htm in any case", () => {
  // Given
  const files = ['/workspace/project/mockup.html', 'C:\\Users\\me\\project\\mockup.HTM', '\\\\server\\share\\project\\mockup.Html'];

  // When
  const kept = files.map((file) => {
    const [artifact] = report({ kind: 'preview', file }).reported;
    return artifact?.kind === 'preview' ? artifact.file : undefined;
  });

  // Then
  assert.deepEqual(kept, files);
});

test("what's wrong with a report is what Claude is told, to fix it", () => {
  // When
  const told = WRONG.map(([args]) => report(args).reply?.result?.content?.[0]?.text);

  // Then
  assert.deepEqual(
    told,
    WRONG.map(([, message]) => message),
  );
});

test('a report that is wrong is an error, and nothing is handed on', () => {
  // When
  const outcomes = WRONG.map(([args]) => {
    const { reply, reported } = report(args);
    return { isError: reply?.result?.isError, handedOn: reported.length };
  });

  // Then
  assert.deepEqual(
    outcomes,
    WRONG.map(() => ({ isError: true, handedOn: 0 })),
  );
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
  const call = { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: ArtifactServer.TOOL, arguments: { kind: 'commit', sha: 'abcdef0' } } };

  // When
  const { reply, reported } = send(call, 'another');

  // Then
  assert.deepEqual({ code: reply?.error?.code, reported }, { code: -32601, reported: [] });
});

test('claude connects to the server and lists its tool, without calling the model', { timeout: 90_000 }, async (t) => {
  // Given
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
    child.on('close', () => reject(new Error('claude exited before it connected to the server')));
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

  // When
  child.stdin.write(`${JSON.stringify({ type: 'control_request', request_id: 'start', request: { subtype: 'initialize' } })}\n`);
  const server = (await status).response?.response?.mcpServers?.find((each) => each.name === ArtifactServer.NAME);

  // Then
  assert.deepEqual({ status: server?.status, tools: server?.tools?.map((tool) => tool.name) }, { status: 'connected', tools: ['report_artifact'] });
});
