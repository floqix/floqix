// Tests for following one of Claude Code's commands to its end (claudeCommandRun.main.ts),
// each on a program of Node's in place of claude.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { ClaudeCommandRun } from './claudeCommandRun.main.ts';

const TIMEOUT = 30_000;

// A program that runs script, as claude would run a command.
function programOf(script: string) {
  return spawn(process.execPath, ['-e', script], { windowsHide: true });
}

test('a command that ends says what it printed, with its exit code', { timeout: TIMEOUT }, async () => {
  // Given
  const program = programOf("console.log('[]'); process.exitCode = 3;");

  // When
  const outcome = await new ClaudeCommandRun(program, TIMEOUT).outcome();

  // Then
  assert.deepEqual(outcome, { kind: 'ended', code: 3, stdout: '[]\n', said: '[]\n' });
});

test('what a command says on stderr is in what it said, not in what it printed', { timeout: TIMEOUT }, async () => {
  // Given
  const program = programOf("console.error('No MCP server found');");

  // When
  const outcome = await new ClaudeCommandRun(program, TIMEOUT).outcome();

  // Then
  assert.deepEqual(outcome, { kind: 'ended', code: 0, stdout: '', said: 'No MCP server found\n' });
});

test('only the end of what a command said is kept, but all it printed', { timeout: TIMEOUT }, async () => {
  // Given
  const program = programOf("process.stdout.write('a'.repeat(1500));");

  // When
  const outcome = await new ClaudeCommandRun(program, TIMEOUT).outcome();

  // Then
  assert.deepEqual(outcome, { kind: 'ended', code: 0, stdout: 'a'.repeat(1500), said: 'a'.repeat(1000) });
});

test('a command that reads its stdin finds it closed, and ends', { timeout: TIMEOUT }, async () => {
  // Given
  const program = programOf("process.stdin.on('end', () => console.log('closed')).resume();");

  // When
  const outcome = await new ClaudeCommandRun(program, TIMEOUT).outcome();

  // Then
  assert.deepEqual(outcome, { kind: 'ended', code: 0, stdout: 'closed\n', said: 'closed\n' });
});

test("a command that can't start says why", { timeout: TIMEOUT }, async () => {
  // Given
  const program = spawn('floqix-no-such-program', []);

  // When
  const outcome = await new ClaudeCommandRun(program, TIMEOUT).outcome();

  // Then
  assert.equal(outcome.kind === 'failed' && outcome.error.code, 'ENOENT');
});

test('a command that takes too long is late', { timeout: TIMEOUT }, async () => {
  // Given
  const program = programOf('setInterval(() => {}, 1000);');

  // When
  const outcome = await new ClaudeCommandRun(program, 200).outcome();

  // Then
  assert.deepEqual(outcome, { kind: 'late' });
});
