// Tests for the calls of a chat's earlier answers still at work in the background
// (backgroundCalls.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AgentDetails, BackgroundCommand, ToolStep } from '../../../lib/bridge.ts';
import { BackgroundCalls } from './backgroundCalls.ts';

// A call that started a subagent in the background, as claude says of it.
function agent(id: string, state: AgentDetails['state']): ToolStep {
  return { id, type: 'tool', tool: 'Agent', kind: 'agent', status: 'done', input: { description: id }, agent: { background: true, startedAt: 1000, state } };
}

// A command run in the background, as claude says of it.
function command(id: string, state: BackgroundCommand['state']): ToolStep {
  return { id, type: 'tool', tool: 'Bash', kind: 'command', status: 'done', input: { command: 'npm run dev' }, background: { startedAt: 1000, state } };
}

const READ: ToolStep = { id: 'read', type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: { file_path: 'notes.txt' } };

test('a subagent that works, or a command that runs, is at work', () => {
  // Given
  const calls = [agent('a', 'working'), agent('b', 'finished'), command('c', 'running'), command('d', 'failed'), READ];

  // When
  const atWork = calls.map(BackgroundCalls.isAtWork);

  // Then
  assert.deepEqual(atWork, [true, false, true, false, false]);
});

test('a call at work is kept as claude last said of it', () => {
  // Given
  const calls = new Map([['a', agent('a', 'working')]]);
  const now = { ...agent('a', 'working'), result: 'Read three files' };

  // When
  const next = BackgroundCalls.withCall(calls, now);

  // Then
  assert.deepEqual([...next.values()], [now]);
});

test('a call leaves the calls at work once it has ended', () => {
  // Given
  const calls = new Map([
    ['a', agent('a', 'working')],
    ['c', command('c', 'running')],
  ]);

  // When
  const next = BackgroundCalls.withCall(calls, command('c', 'finished'));

  // Then
  assert.deepEqual([...next.keys()], ['a']);
});

test('a call that has ended and was never at work leaves the calls as they were', () => {
  // Given
  const calls = new Map([['a', agent('a', 'working')]]);

  // When
  const next = BackgroundCalls.withCall(calls, command('c', 'stopped'));

  // Then
  assert.equal(next, calls);
});
