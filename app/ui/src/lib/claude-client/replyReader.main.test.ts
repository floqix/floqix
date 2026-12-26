// Tests for what claude's answers to the app's requests say (replyReader.main.ts), written as
// claude 2.1.358 gives them. npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import type { ControlResponse } from './interfaces/ControlResponse.main.ts';
import { ReplyReader } from './replyReader.main.ts';

test('claude says why it could not do as asked, or that it could, or neither', () => {
  // Given
  const responses: ControlResponse[] = [{ subtype: 'success' }, { subtype: 'error', error: 'Cannot set permission mode' }, { subtype: 'error' }];

  // When
  const problems = responses.map(ReplyReader.problem);

  // Then
  assert.deepEqual(problems, [undefined, 'Cannot set permission mode', 'it gave no reason.']);
});

test("claude's answer gives the end of the output, how much was printed and whether it's cut", () => {
  // Given
  const response: ControlResponse = { subtype: 'success', request_id: 'output-1', response: { output: 'ready in 812 ms\n', total_bytes: 12_400, truncated: true } };

  // When
  const output = ReplyReader.taskOutput(response);

  // Then
  assert.deepEqual(output, { output: 'ready in 812 ms\n', totalBytes: 12_400, truncated: true });
});

test("an answer without the output's size counts what it gave, and one that isn't cut says so", () => {
  // Given
  const response: ControlResponse = { subtype: 'success', response: { output: 'hello\n' } };

  // When
  const output = ReplyReader.taskOutput(response);

  // Then
  assert.deepEqual(output, { output: 'hello\n', totalBytes: 6, truncated: false });
});

test("claude saying it couldn't read the output, or answering without it, gives why", () => {
  // Given
  const responses: ControlResponse[] = [
    { subtype: 'error', error: 'No such task: b2gojv064' },
    { subtype: 'success', response: {} },
  ];

  // When
  const outputs = responses.map(ReplyReader.taskOutput);

  // Then
  assert.deepEqual(outputs, [{ error: 'No such task: b2gojv064' }, { error: "Claude couldn't read the command's output." }]);
});

test("claude's answer says which files a rewind would change", () => {
  // Given
  const files = [path.resolve('project', 'a.txt'), path.resolve('project', 'b.txt')];
  const responses: ControlResponse[] = [
    { subtype: 'success', response: { canRewind: true, filesChanged: [...files, 7] } },
    // The rewind itself names no files.
    { subtype: 'success', response: { canRewind: true } },
  ];

  // When
  const rewinds = responses.map(ReplyReader.rewind);

  // Then
  assert.deepEqual(rewinds, [{ files }, { files: [] }]);
});

test("claude's answer says why it can restore no file", () => {
  // Given
  const responses: ControlResponse[] = [
    { subtype: 'success', response: { canRewind: false, error: 'No file checkpoint found for this message.' } },
    { subtype: 'error', error: 'File rewinding is not enabled.' },
    { subtype: 'success' },
    { subtype: 'success', response: { canRewind: 'yes', error: 3 } },
  ];

  // When
  const rewinds = responses.map(ReplyReader.rewind);

  // Then
  assert.deepEqual(rewinds, [
    { error: 'No file checkpoint found for this message.' },
    { error: 'File rewinding is not enabled.' },
    { error: "Claude couldn't restore the files." },
    { error: "Claude couldn't restore the files." },
  ]);
});

test('only what claude describes as an MCP server is one', () => {
  // Given
  const replies = [{ mcpServers: [{ name: 'charts', status: 'connected' }, 'charts', null] }, { mcpServers: 'none' }, {}];

  // When
  const servers = replies.map(ReplyReader.mcpServers);

  // Then
  assert.deepEqual(servers, [[{ name: 'charts', status: 'connected' }], [], []]);
});
