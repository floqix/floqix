// Tests for the MCP servers the Skills page lists, from claude's answer to mcp_status
// (mcpServers.main.ts). Each report is as claude gives one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { McpServers } from './mcpServers.main.ts';

test('a server claude starts shows its command, an argument with a space in quotes, and its tools', () => {
  // Given
  const report = [
    {
      name: 'notes',
      status: 'connected',
      scope: 'user',
      config: { type: 'stdio', command: 'node', args: ['my tools/notes.js', '--fast'] },
      tools: [{ name: 'read_note', annotations: { readOnly: true } }, { name: 'write_note' }],
    },
  ];

  // When
  const servers = McpServers.fromReport(report);

  // Then
  const expected = [
    {
      name: 'notes',
      status: 'connected',
      scope: 'user',
      place: 'User scope',
      configScope: 'user',
      transport: 'stdio',
      runs: 'node "my tools/notes.js" --fast',
      tools: [{ name: 'read_note' }, { name: 'write_note' }],
    },
  ];
  assert.deepEqual(servers, expected);
});

test('a claude.ai connector waiting for you to sign in needs a sign-in, at its URL', () => {
  // Given
  const report = [
    {
      name: 'claude.ai Gmail',
      status: 'needs-auth',
      scope: 'claudeai',
      source: 'claudeai',
      config: { type: 'claudeai-proxy', url: 'https://gmailmcp.googleapis.com/mcp/v1', id: 'mcpsrv_1' },
      tools: [],
    },
  ];

  // When
  const servers = McpServers.fromReport(report);

  // Then
  const expected = [
    {
      name: 'claude.ai Gmail',
      status: 'needs-sign-in',
      scope: 'claude.ai',
      place: 'claude.ai',
      transport: 'claude.ai',
      runs: 'https://gmailmcp.googleapis.com/mcp/v1',
      tools: [],
    },
  ];
  assert.deepEqual(servers, expected);
});

test("a server that failed keeps why, in claude's words", () => {
  // Given
  const report = [{ name: 'faraway', status: 'failed', error: 'ECONNREFUSED: Unable to connect.', scope: 'user', config: { type: 'http', url: 'http://127.0.0.1:9/mcp' } }];

  // When
  const [server] = McpServers.fromReport(report);

  // Then
  assert.deepEqual({ status: server?.status, problem: server?.problem, transport: server?.transport }, { status: 'failed', problem: 'ECONNREFUSED: Unable to connect.', transport: 'web' });
});

test('a server still connecting, or disabled, says so', () => {
  // Given
  const report = [
    { name: 'slow', status: 'pending', scope: 'user', config: { type: 'sse', url: 'https://slow.example/sse' } },
    { name: 'resting', status: 'disabled', scope: 'user', config: { type: 'stdio', command: 'rest' } },
  ];

  // When
  const servers = McpServers.fromReport(report);

  // Then
  assert.deepEqual(
    servers.map((server) => server.status),
    ['disabled', 'connecting'],
  );
});

test("a state the page doesn't know is taken as failed, saying what claude called it", () => {
  // Given
  const report = [{ name: 'odd', status: 'sleeping', scope: 'user', config: { type: 'stdio', command: 'odd' } }];

  // When
  const [server] = McpServers.fromReport(report);

  // Then
  assert.deepEqual({ status: server?.status, problem: server?.problem }, { status: 'failed', problem: "Claude Code says it's sleeping." });
});

test("where a server comes from is Claude Code's when the page doesn't know its scope", () => {
  // Given
  const report = [{ name: 'given', status: 'connected', scope: 'dynamic', config: { type: 'stdio', command: 'given' } }];

  // When
  const [server] = McpServers.fromReport(report);

  // Then
  assert.deepEqual({ scope: server?.scope, place: server?.place }, { scope: 'other', place: 'Claude Code' });
});

test("each server in Claude Code's settings says which of them it's in, and a connector says none", () => {
  // Given
  const report = [
    { name: 'a-everywhere', status: 'connected', scope: 'user', config: { type: 'stdio', command: 'a' } },
    { name: 'b-here', status: 'connected', scope: 'local', config: { type: 'stdio', command: 'b' } },
    { name: 'c-shared', status: 'connected', scope: 'project', config: { type: 'stdio', command: 'c' } },
    { name: 'claude.ai Linear', status: 'connected', scope: 'claudeai', config: { type: 'claudeai-proxy', url: 'https://mcp.linear.app/mcp' } },
  ];

  // When
  const servers = McpServers.fromReport(report);

  // Then
  assert.deepEqual(
    servers.map((server) => server.configScope),
    ['user', 'local', 'project', undefined],
  );
});

test("the servers Claude Code's settings block are listed as removed, A to Z, a claude.ai connector's at claude.ai", () => {
  // Given
  const names = ['notes-db', 'claude.ai Gmail'];

  // When
  const servers = McpServers.removed(names);

  // Then
  const expected = [
    { name: 'claude.ai Gmail', status: 'removed', scope: 'claude.ai', place: 'claude.ai', transport: 'claude.ai', runs: '', tools: [] },
    { name: 'notes-db', status: 'removed', scope: 'other', place: 'Claude Code', transport: 'web', runs: '', tools: [] },
  ];
  assert.deepEqual(servers, expected);
});

test('the servers are listed A to Z, and a report with no name is left out', () => {
  // Given
  const report = [
    { name: 'zeta', status: 'connected' },
    { status: 'connected' },
    { name: 'alpha', status: 'connected' },
  ];

  // When
  const servers = McpServers.fromReport(report);

  // Then
  assert.deepEqual(
    servers.map((server) => server.name),
    ['alpha', 'zeta'],
  );
});

test("a check where claude isn't installed says so", () => {
  // Given
  const error: NodeJS.ErrnoException = Object.assign(new Error('spawn claude ENOENT'), { code: 'ENOENT' });

  // When
  const check = McpServers.checked({ servers: [], settled: false, problem: { kind: 'failed', error } });

  // Then
  assert.deepEqual(check, { problem: "Claude Code isn't installed, so Floqix can't ask it for its MCP servers." });
});

test('a check where claude ends before it says gives what it said on stderr', () => {
  // Given
  const answer = { servers: [], settled: false, problem: { kind: 'ended' as const, code: 1, stderr: 'Invalid API key\n', failure: undefined } };

  // When
  const check = McpServers.checked(answer);

  // Then
  assert.deepEqual(check, { problem: 'Claude Code exited before it said which MCP servers it has: Invalid API key' });
});

test('a check where claude never answers says it ran out of time', () => {
  // Given
  const answer = { servers: [], settled: false, problem: { kind: 'late' as const } };

  // When
  const check = McpServers.checked(answer);

  // Then
  assert.deepEqual(check, { problem: "Claude Code didn't say which MCP servers it has in time." });
});
