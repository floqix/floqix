// Tests for asking claude which MCP servers it has (reportedMcpServers.main.ts), first with
// one that answers as the test says, and then with the claude that's installed, which says
// without calling the model. Each of those tests starts it with only the servers it gives it
// (--strict-mcp-config), never this machine's own, and is skipped where claude isn't
// installed.
import assert from 'node:assert/strict';
import os from 'node:os';
import { test } from 'node:test';
import { ChildProcessClaudeCli } from '../../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';
import type { ClaudeMcpServer } from '../../../../../lib/claude-client/interfaces/ClaudeMcpServer.main.ts';
import { RecordingClaudeCli } from '../../../../../lib/claude-client/recordingClaudeCli.main.ts';
import { TestClaudeProcess } from '../../../../../lib/claude-client/testClaudeProcess.main.ts';
import type { McpStatusAnswer } from '../McpStatusAnswer.main.ts';
import { ReportedMcpServers } from './reportedMcpServers.main.ts';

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

// The claude that's installed, started with only one MCP server, named name, which Node runs
// script for, as an MCP config gives it.
function claudeWithOnly(name: string, script: string) {
  const servers = { [name]: { command: process.execPath, args: ['-e', script] } };
  return new ChildProcessClaudeCli([...ClaudeClient.ARGS, '--strict-mcp-config', '--mcp-config', JSON.stringify({ mcpServers: servers })], os.tmpdir());
}

// A claude that names what each of reports gives in turn, once it's asked which servers it has,
// and says nothing more after the last.
class ReportingClaudeCli extends RecordingClaudeCli<{ request: { subtype: string } }> {
  private readonly reports: ClaudeMcpServer[][];

  constructor(...reports: ClaudeMcpServer[][]) {
    super();
    this.reports = reports;
  }

  override write(text: string) {
    super.write(text);
    if (this.written.at(-1)?.request.subtype === 'initialize') return this.answer({ subtype: 'success', response: {} });
    const mcpServers = this.reports.shift();
    if (mcpServers) this.answer({ subtype: 'success', response: { mcpServers } });
  }
}

// The servers claude named in answer, each with its name, state and tools, or none when it
// named none.
function reported(answer: McpStatusAnswer) {
  // What claude reported of each server, which the tests only read.
  return answer.servers as { name?: string; status?: string; tools?: { name?: string }[] }[];
}

test('claude is asked again until it names a server and is done connecting to each', async () => {
  // Given
  const cli = new ReportingClaudeCli([], [{ name: 'notes', status: 'pending' }], [{ name: 'notes', status: 'connected' }]);

  // When
  const answer = await ReportedMcpServers.read(cli, CHECK_MS);

  // Then
  assert.deepEqual(answer, { servers: [{ name: 'notes', status: 'connected' }], settled: true });
});

test('a server that never answers is still connecting once claude has had its time', async () => {
  // Given
  const cli = new ReportingClaudeCli([{ name: 'faraway', status: 'pending' }]);

  // When
  const answer = await ReportedMcpServers.read(cli, 1000);

  // Then
  assert.deepEqual(answer, { servers: [{ name: 'faraway', status: 'pending' }], settled: false });
});

test('a claude that never names its servers is late', async () => {
  // Given
  const cli = new ReportingClaudeCli();

  // When
  const answer = await ReportedMcpServers.read(cli, 100);

  // Then
  assert.deepEqual(answer, { servers: [], settled: false, problem: { late: true } });
});

test('claude names a server once it has connected to it, with its tools', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const cli = claudeWithOnly('tiny', TINY_SERVER);

  // When
  const answer = await ReportedMcpServers.read(cli, CHECK_MS);

  // Then
  const tiny = reported(answer).find((server) => server.name === 'tiny');
  assert.deepEqual(
    { problem: answer.problem, settled: answer.settled, status: tiny?.status, tools: tiny?.tools?.map((tool) => tool.name) },
    { problem: undefined, settled: true, status: 'connected', tools: ['say_hello'] },
  );
});

test('claude names a server it couldn\'t start as failed, once it has given up on it', { timeout: 90_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const cli = claudeWithOnly('broken', 'process.exit(1)');

  // When
  const answer = await ReportedMcpServers.read(cli, CHECK_MS);

  // Then
  assert.deepEqual(
    reported(answer).map((server) => ({ name: server.name, status: server.status })),
    [{ name: 'broken', status: 'failed' }],
  );
});
