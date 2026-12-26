// Tests for the tool Claude calls to report a commit it made, a pull request it opened or
// a page it made for you to look at (reportArtifactTool.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Artifact } from '../../bridge.ts';
import { ReportArtifactTool } from './reportArtifactTool.main.ts';

// What the tool answers a call with args, as Claude wrote them, with the artifacts it
// handed on.
function report(args: unknown) {
  const reported: Artifact[] = [];
  const answer = new ReportArtifactTool((artifact) => reported.push(artifact)).call(args);
  return { answer, reported };
}

test('it requires only the kind, as which other field it needs depends on that', () => {
  // Given
  const tool = new ReportArtifactTool(() => {});

  // When
  const { required } = tool.definition.inputSchema;

  // Then
  assert.deepEqual(required, ['kind']);
});

test('a commit Claude reports is handed on', () => {
  // Given
  const commit = { kind: 'commit', sha: '3f2a9c1', title: 'Send people back where they were after signing in' };

  // When
  const { reported } = report(commit);

  // Then
  assert.deepEqual(reported, [commit]);
});

test('Claude is told that what it reported is listed in the side panel', () => {
  // Given
  const commit = { kind: 'commit', sha: '3f2a9c1' };

  // When
  const { answer } = report(commit);

  // Then
  assert.deepEqual(answer, { text: 'Done: it is listed in the side panel beside the chat.' });
});

test("a report that is wrong is an error that says what's wrong with it, and nothing is handed on", () => {
  // Given
  const wrong = { kind: 'file', sha: 'abcdef0' };

  // When
  const outcome = report(wrong);

  // Then
  assert.deepEqual(outcome, { answer: { text: "kind must be 'commit', 'pull_request' or 'preview'.", isError: true }, reported: [] });
});
