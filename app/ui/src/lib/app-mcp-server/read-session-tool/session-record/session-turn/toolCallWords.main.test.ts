// Tests for how a call of a tool reads to Claude (toolCallWords.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SampleMessages } from '../../sampleMessages.main.ts';
import { ToolCallWords } from './toolCallWords.main.ts';

test('a call is the tool, with what says best what it was called for', () => {
  // Given
  const calls = [
    SampleMessages.call('Bash', { description: 'Run the tests', command: 'npm test' }),
    SampleMessages.call('Read', { file_path: '/workspace/notes.txt', limit: 20 }),
    SampleMessages.call('Grep', { path: 'src', pattern: 'rate limit' }),
    SampleMessages.call('Agent', { subagent_type: 'Explore', description: 'Find the login', prompt: 'Find where people log in.' }),
  ];

  // When
  const words = calls.map(ToolCallWords.of);

  // Then
  assert.deepEqual(words, ['Bash: npm test', 'Read: /workspace/notes.txt', 'Grep: rate limit', 'Agent: Find the login']);
});

test('a call that says it in no field the app knows is all it was called with, and one with nothing is its tool', () => {
  // Given
  const calls = [SampleMessages.call('mcp__floqix__report_artifact', { kind: 'commit', sha: '3f2a9c1' }), SampleMessages.call('ExitPlanMode', {})];

  // When
  const words = calls.map(ToolCallWords.of);

  // Then
  assert.deepEqual(words, ['mcp__floqix__report_artifact: {"kind":"commit","sha":"3f2a9c1"}', 'ExitPlanMode']);
});

test('how a call ended is said unless it did what it was called for', () => {
  // Given
  const calls = [
    SampleMessages.call('Bash', { command: 'npm test' }),
    SampleMessages.call('Bash', { command: 'npm test' }, { status: 'failed', exitCode: 1 }),
    SampleMessages.call('Edit', { file_path: 'a.ts' }, { status: 'failed' }),
    SampleMessages.call('Bash', { command: 'npm start' }, { status: 'stopped' }),
    SampleMessages.call('Bash', { command: 'npm run build' }, { status: 'running' }),
  ];

  // When
  const states = calls.map(ToolCallWords.state);

  // Then
  assert.deepEqual(states, [undefined, 'exit code 1', 'failed', 'stopped', 'running']);
});
