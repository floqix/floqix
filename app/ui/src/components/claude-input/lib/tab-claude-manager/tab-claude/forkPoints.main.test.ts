// Tests for where the answers of a run can be forked (forkPoints.main.ts). The messages
// are written as claude prints them in stream-json. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ContentBlock } from '../../../../../lib/claude-client/interfaces/ContentBlock.main.ts';
import type { StreamMessage } from '../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import type { TextBlock } from '../../../../../lib/claude-client/interfaces/TextBlock.main.ts';
import type { ThinkingBlock } from '../../../../../lib/claude-client/interfaces/ThinkingBlock.main.ts';
import type { ToolUseBlock } from '../../../../../lib/claude-client/interfaces/ToolUseBlock.main.ts';
import { ForkPoints } from './forkPoints.main.ts';

const SESSION = '098f1c0a-4483-4dca-9ac9-46470b514f0a';
const ENTRY = 'c94e60c8-1b51-48ed-8439-9e077be688b6';

// Blocks of Claude's messages: a summary of its thinking, what it wrote, and the tool call
// with the ID call-call-1.
const THINKING: ThinkingBlock = { type: 'thinking', thinking: '' };
const TEXT: TextBlock = { type: 'text', text: 'OK' };
const CALL: ToolUseBlock = { type: 'tool_use', id: 'call-call-1', name: 'Read' };

// One block of a message of Claude's, as claude prints it: a message of its own, with
// its own ID (uuid), from the subagent started by the call with the ID parent when there
// is one.
function assistant(uuid: string, block: ContentBlock, parent?: string): StreamMessage {
  return { type: 'assistant', uuid, parent_tool_use_id: parent, message: { content: [block] } };
}

// A message claude prints as sent to Claude, in the session's own conversation: the
// prompt it echoes (isReplay), a tool's result, or the note it adds when you stop it.
function user(uuid: string, text: string, { replay = false, parent }: { replay?: boolean; parent?: string } = {}): StreamMessage {
  return { type: 'user', uuid, isReplay: replay, parent_tool_use_id: parent, message: { content: [{ type: 'text', text }] } };
}

test("a reply is forked at the last entry Claude wrote for it, not at a subagent's", () => {
  // Given
  const forkPoints = new ForkPoints();
  for (const message of [
    assistant('thinking-1', THINKING),
    assistant('call-1', CALL),
    assistant('subagent-1', TEXT, 'call-call-1'),
    assistant('thinking-2', THINKING),
    assistant(ENTRY, TEXT),
    assistant('subagent-2', TEXT, 'call-call-1'),
    { type: 'result', result: 'OK', session_id: SESSION },
  ]) {
    forkPoints.read(message);
  }

  // When
  const forkPoint = forkPoints.take(SESSION);

  // Then
  const expected = { sessionId: SESSION, at: ENTRY };
  assert.deepEqual(forkPoint, expected);
});

test("a run's first answer has its own fork point", () => {
  // Given
  const forkPoints = new ForkPoints();
  forkPoints.read(assistant(ENTRY, TEXT));

  // When
  const forkPoint = forkPoints.take(SESSION);

  // Then
  const expected = { sessionId: SESSION, at: ENTRY };
  assert.deepEqual(forkPoint, expected);
});

test('an answer Claude wrote nothing for has no fork point', () => {
  // Given
  const forkPoints = new ForkPoints();
  forkPoints.read(assistant(ENTRY, TEXT));
  forkPoints.take(SESSION);

  // When
  // An answer to a slash command, which claude gives without Claude writing anything.
  const forkPoint = forkPoints.take(SESSION);

  // Then
  assert.equal(forkPoint, undefined);
});

test('a later answer in the run has its own fork point', () => {
  // Given
  const forkPoints = new ForkPoints();
  forkPoints.read(assistant(ENTRY, TEXT));
  forkPoints.take(SESSION);
  // An answer to a slash command, which claude gives without Claude writing anything.
  forkPoints.take(SESSION);
  forkPoints.read(assistant('later', TEXT));

  // When
  const forkPoint = forkPoints.take(SESSION);

  // Then
  const expected = { sessionId: SESSION, at: 'later' };
  assert.deepEqual(forkPoint, expected);
});

test('an answer that names no session has no fork point', () => {
  // Given
  const forkPoints = new ForkPoints();
  forkPoints.read(assistant(ENTRY, TEXT));

  // When
  const forkPoint = forkPoints.take(undefined);

  // Then
  assert.equal(forkPoint, undefined);
});

test("a turn you stopped is forked at the note claude ends it with, after all Claude did, not at a subagent's", () => {
  // Given
  const forkPoints = new ForkPoints();
  // A tool's result in the main agent's conversation, as claude prints it: with null for
  // parent_tool_use_id, which a StreamMessage reads as missing.
  const result: StreamMessage = JSON.parse(
    '{"type":"user","uuid":"result-1","parent_tool_use_id":null,"message":{"content":[{"type":"tool_result","tool_use_id":"call-call-1","content":"Blocked"}]}}',
  );
  for (const message of [
    user('prompt', 'Run sleep 40', { replay: true }),
    assistant('thinking-1', THINKING),
    assistant('call-1', CALL),
    user('subagent-result', 'done', { parent: 'call-call-1' }),
    result,
    { type: 'system', subtype: 'thinking_tokens', uuid: 'not-an-entry' },
    user(ENTRY, '[Request interrupted by user]'),
    { type: 'result', is_error: true, session_id: SESSION },
  ] satisfies StreamMessage[]) {
    forkPoints.read(message);
  }

  // When
  const forkPoint = forkPoints.take(SESSION, true);

  // Then
  const expected = { sessionId: SESSION, at: ENTRY };
  assert.deepEqual(forkPoint, expected);
});

// ForkPoints that have read a turn you stopped before Claude wrote anything.
function stoppedBeforeWriting() {
  const forkPoints = new ForkPoints();
  forkPoints.read(user('prompt', 'Write an essay', { replay: true }));
  forkPoints.read(user(ENTRY, '[Request interrupted by user]'));
  return forkPoints;
}

test('a turn stopped before Claude wrote anything is forked at the note too', () => {
  // Given
  const forkPoints = stoppedBeforeWriting();

  // When
  const forkPoint = forkPoints.take(SESSION, true);

  // Then
  const expected = { sessionId: SESSION, at: ENTRY };
  assert.deepEqual(forkPoint, expected);
});

test("a reply doesn't take a message sent to Claude for the end of what Claude wrote", () => {
  // Given
  const forkPoints = stoppedBeforeWriting();
  forkPoints.take(SESSION, true);
  forkPoints.read(assistant('reply', TEXT));
  forkPoints.read(user('steered', 'And this', { replay: true }));

  // When
  const forkPoint = forkPoints.take(SESSION);

  // Then
  const expected = { sessionId: SESSION, at: 'reply' };
  assert.deepEqual(forkPoint, expected);
});
