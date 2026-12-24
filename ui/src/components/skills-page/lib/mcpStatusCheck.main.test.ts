// Tests for asking claude which MCP servers it has (mcpStatusCheck.main.ts), with the
// claude that's installed, which says without calling the model. Each test starts it with
// only the servers it gives it (--strict-mcp-config), never this machine's own, and is
// skipped where claude isn't installed.
import assert from 'node:assert/strict';
import os from 'node:os';
import { test } from 'node:test';
import { ClaudeCommand } from '../../claude-input/claudeCommand.main.ts';
import { McpStatusCheck, type McpStatusAnswer } from './mcpStatusCheck.main.ts';

// How long a test waits for claude: it connects to a server on the local machine in a
// second or two.
const CHECK_MS = 60_000;

// A tiny MCP server, which Node runs: it says who it is, and lists one tool, say_hello.
const TINY_SERVER = `
const lines = require('node:readline').createInterface({ input: process.stdin });
lines.on('line', (line) => {
  const message = JSON.parse(line);
  const answer = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }) + '\\n');
  if (message.method === 'initialize') answer({ protocolVersion: message.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'tiny', version: '1.0.0' } });
  else if (message.method === 'tools/list') answer({ tools: [{ name: 'say_hello', description: 'Says hello.', inputSchema: { type: 'object' } }] });
  else if (message.id !== undefined) answer({});
});
`;

// claude's arguments that give it only the servers in servers, as an MCP config gives them.
function onlyServers(servers: Record<string, unknown>) {
  return ['--strict-mcp-config', '--mcp-config', JSON.stringify({ mcpServers: servers })];
}

// The servers claude named in answer, each with its name, state and tools, or none when it
// named none.
function reported(answer: McpStatusAnswer) {
  // What claude reported of each server, which the tests only read.
  return answer.kind === 'answered' ? (answer.servers as { name?: string; status?: string; tools?: { name?: string }[] }[]) : [];
}

// Whether claude is installed: whether it starts, as it does here only to say its version.
function claudeIsInstalled() {
  const child = ClaudeCommand.spawn(['--version']);
  return new Promise<boolean>((resolve) => {
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code !== 'ENOENT'));
    child.on('close', () => resolve(true));
  });
}

test('claude names a server once it has connected to it, with its tools', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const args = onlyServers({ tiny: { command: process.execPath, args: ['-e', TINY_SERVER] } });

  // When
  const answer = await McpStatusCheck.run({ args, cwd: os.tmpdir(), ms: CHECK_MS });

  // Then
  const tiny = reported(answer).find((server) => server.name === 'tiny');
  assert.deepEqual(
    { kind: answer.kind, settled: answer.kind === 'answered' && answer.settled, status: tiny?.status, tools: tiny?.tools?.map((tool) => tool.name) },
    { kind: 'answered', settled: true, status: 'connected', tools: ['say_hello'] },
  );
});

test('claude names a server it couldn\'t start as failed, once it has given up on it', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await claudeIsInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const args = onlyServers({ broken: { command: process.execPath, args: ['-e', 'process.exit(1)'] } });

  // When
  const answer = await McpStatusCheck.run({ args, cwd: os.tmpdir(), ms: CHECK_MS });

  // Then
  assert.deepEqual(
    reported(answer).map((server) => ({ name: server.name, status: server.status })),
    [{ name: 'broken', status: 'failed' }],
  );
});
