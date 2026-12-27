// Tests for how a chat follows its subagents (subagents.ts): which it has started, the
// state of each, and how many are at work, for its map of them and the pill under its
// text box. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage, Step, ToolStep } from '../../../lib/bridge.ts';
import { AgentStates } from './agent-state/agentStates.ts';
import { Subagents } from './subagents.ts';
import { SummaryStates } from './summary-state/summaryStates.ts';

// A call that starts a subagent, as the chat keeps it, in the given state.
function agent(id: string, status: ToolStep['status'], fields: Partial<ToolStep> = {}): ToolStep {
  return { id, type: 'tool', tool: 'Agent', kind: 'agent', status, input: { description: id }, ...fields };
}

// An answer of Claude's, with the steps it took on the way.
function answer(steps: Step[]): ChatMessage {
  return { role: 'claude', text: 'Done.', at: 0, workedMs: 1000, answerId: 'run:0', steps };
}

const read: ToolStep = { id: 'read', type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: { file_path: 'a.txt' } };

// How many subagents are at work, and their state as a whole.
const summary = (messages: ChatMessage[], live?: Step[]) => Subagents.summary(Subagents.ofChat(messages, live));

test('an empty conversation has no pill', () => {
  // Given
  const messages: ChatMessage[] = [];

  // When
  const pill = summary(messages);

  // Then
  assert.equal(pill, undefined);
});

test('a conversation with no subagent has no pill', () => {
  // Given
  const messages = [answer([read])];

  // When
  const pill = summary(messages, [read]);

  // Then
  assert.equal(pill, undefined);
});

test('the subagents working in the turn under way are counted, nested ones too', () => {
  // Given
  const live = [agent('a', 'running'), agent('b', 'running'), agent('c', 'done'), agent('d', 'running', { parent: 'a' }), read];

  // When
  const pill = summary([], live);

  // Then
  const expected = { working: 3, state: SummaryStates.RUNNING };
  assert.deepEqual(pill, expected);
});

test('once the turn is over, a subagent that finished is not at work', () => {
  // Given
  const messages = [answer([agent('a', 'done')])];

  // When
  const pill = summary(messages);

  // Then
  const expected = { working: 0, state: SummaryStates.IDLE };
  assert.deepEqual(pill, expected);
});

test('once the turn is over, none is at work, even one whose call was still running', () => {
  // Given
  const messages = [answer([agent('a', 'running')])];

  // When
  const pill = summary(messages);

  // Then
  const expected = { working: 0, state: SummaryStates.IDLE };
  assert.deepEqual(pill, expected);
});

test('once the turn is over, one that failed shows', () => {
  // Given
  const messages = [answer([agent('a', 'failed'), agent('b', 'done')])];

  // When
  const pill = summary(messages, []);

  // Then
  const expected = { working: 0, state: SummaryStates.FAILED };
  assert.deepEqual(pill, expected);
});

test('a subagent at work outweighs one that failed', () => {
  // Given
  const messages = [answer([agent('a', 'failed')])];

  // When
  const pill = summary(messages, [agent('b', 'running')]);

  // Then
  const expected = { working: 1, state: SummaryStates.RUNNING };
  assert.deepEqual(pill, expected);
});

test('a subagent you stopped never failed', () => {
  // Given
  const messages = [answer([agent('a', 'stopped')])];

  // When
  const pill = summary(messages);

  // Then
  const expected = { working: 0, state: SummaryStates.IDLE };
  assert.deepEqual(pill, expected);
});

// A subagent in the background, after its call returned, in the state claude last said.
function inBackground(id: string, state: NonNullable<ToolStep['agent']>['state'], activity?: string) {
  return agent(id, 'done', { agent: { startedAt: 0, background: true, state, ...(activity && { activity }) } });
}

test('a subagent in the background works after its call returns', () => {
  // Given
  const launched = inBackground('bg', 'working');

  // When
  const state = Subagents.agentState(launched, true);

  // Then
  assert.equal(state, AgentStates.WORKING);
});

test('a subagent in the background works after its turn', () => {
  // Given
  const launched = inBackground('bg', 'working');

  // When
  const state = Subagents.agentState(launched, false);

  // Then
  assert.equal(state, AgentStates.WORKING);
});

test('a subagent in the background works until claude says it ended', () => {
  // Given
  const failed = inBackground('bg', 'failed');
  const finished = inBackground('bg', 'finished');

  // When
  const states = [Subagents.agentState(failed, true), Subagents.agentState(finished, false)];

  // Then
  assert.deepEqual(states, [AgentStates.FAILED, AgentStates.FINISHED]);
});

test('a subagent in the foreground ends with its turn, whatever claude last said', () => {
  // Given
  const foreground = agent('fg', 'done', { agent: { startedAt: 0, background: false, state: 'working' } });

  // When
  const state = Subagents.agentState(foreground, false);

  // Then
  assert.equal(state, AgentStates.STOPPED);
});

test('a subagent in the foreground whose call is done has finished', () => {
  // Given
  const foreground = agent('fg', 'done');

  // When
  const state = Subagents.agentState(foreground, false);

  // Then
  assert.equal(state, AgentStates.FINISHED);
});

test('a subagent in the background still at work counts once its turn is over', () => {
  // Given
  const messages = [answer([inBackground('bg', 'working')])];

  // When
  const pill = summary(messages);

  // Then
  const expected = { working: 1, state: SummaryStates.RUNNING };
  assert.deepEqual(pill, expected);
});

test('a subagent in the background that finished does not count once its turn is over', () => {
  // Given
  const messages = [answer([inBackground('bg', 'finished')])];

  // When
  const pill = summary(messages);

  // Then
  const expected = { working: 0, state: SummaryStates.IDLE };
  assert.deepEqual(pill, expected);
});

// A conversation whose second message is the answer that took the subagent bg, at work
// in the background, and the call of bg as claude last said of it (now).
function conversationWithBackground() {
  const user: ChatMessage = { role: 'user', text: 'Go.', at: 0 };
  const messages = [user, answer([inBackground('bg', 'working')]), answer([read])];
  const now = inBackground('bg', 'working', 'Reading a.txt');
  return { messages, now };
}

test('a subagent in the background shows as claude last said of it, in the answer that took it', () => {
  // Given
  const { messages, now } = conversationWithBackground();

  // When
  const shown = Subagents.withLatestCalls(messages, new Map([['bg', now]]));

  // Then
  assert.equal(shown[1].steps?.[0], now);
});

test("the messages a subagent's call isn't in stay as they were", () => {
  // Given
  const { messages, now } = conversationWithBackground();

  // When
  const shown = Subagents.withLatestCalls(messages, new Map([['bg', now]]));

  // Then
  // The rest stay as they were, so the conversation doesn't draw them again.
  assert.deepEqual([shown[0] === messages[0], shown[2] === messages[2]], [true, true]);
});

test('a conversation with no call to show in it stays as it was', () => {
  // Given
  const { messages } = conversationWithBackground();

  // When
  const shown = Subagents.withLatestCalls(messages, new Map());

  // Then
  assert.equal(shown, messages);
});

// A conversation saved with a subagent at work in the background, in its first answer,
// and another answer with a subagent that finished.
function savedWithBackground() {
  return [answer([inBackground('bg', 'working', 'Reading a.txt')]), answer([read, inBackground('done', 'finished')])];
}

test('a chat opens with a subagent saved at work in the background stopped', () => {
  // Given
  const saved = savedWithBackground();

  // When
  const opened = Subagents.withBackgroundStopped(saved);

  // Then
  const expected = agent('bg', 'done', { agent: { startedAt: 0, background: true, state: 'stopped' } });
  assert.deepEqual(opened[0].steps?.[0], expected);
});

test('a chat opens with the answers that had no subagent at work as they were', () => {
  // Given
  const saved = savedWithBackground();

  // When
  const opened = Subagents.withBackgroundStopped(saved);

  // Then
  assert.equal(opened[1], saved[1]);
});

test('each subagent has its own steps, and one a subagent started knows its parent', () => {
  // Given
  const steps = [
    agent('a', 'running'),
    { ...read, id: 'read-a', parent: 'a' },
    agent('b', 'running', { parent: 'a' }),
    agent('c', 'done'),
    { ...read, id: 'read-c', parent: 'c' },
    read,
  ];

  // When
  const subagents = Subagents.ofChat([answer([agent('old', 'done')])], steps);

  // Then
  const expected = [
    ['old', undefined, false, []],
    ['a', undefined, true, ['read-a', 'b']],
    ['b', 'a', true, []],
    ['c', undefined, true, ['read-c']],
  ];
  assert.deepEqual(
    subagents.map((each) => [each.call.id, each.parent, each.live, each.steps.map((step) => step.id)]),
    expected,
  );
});

test('a call saved before the app told agents apart still counts as one', () => {
  // Given
  const saved: ToolStep = { id: 'old', type: 'tool', tool: 'Task', kind: 'tool', status: 'done', input: {} };

  // When
  const isAgent = Subagents.isAgentCall(saved);

  // Then
  assert.equal(isAgent, true);
});

test('a call to another tool is no agent call', () => {
  // Given
  const call = read;

  // When
  const isAgent = Subagents.isAgentCall(call);

  // Then
  assert.equal(isAgent, false);
});
