// Tests for how a chat follows its subagents (subagents.ts): which it has started, the
// state of each, and how many are at work, for its map of them and the pill under its
// text box. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ChatMessage, Step, ToolStep } from '../../lib/bridge.ts';
import { Subagents } from './subagents.ts';

// A call that starts a subagent, as the chat keeps it, in the given state.
function agent(id: string, status: ToolStep['status'], fields: Partial<ToolStep> = {}): ToolStep {
  return { id, type: 'tool', tool: 'Agent', kind: 'agent', status, input: { description: id }, ...fields };
}

// An answer of Claude's, with the steps it took on the way.
function answer(steps: Step[]): ChatMessage {
  return { role: 'claude', text: 'Done.', at: 0, workedMs: 1000, answerId: 'run:0', steps };
}

const read: Step = { id: 'read', type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: { file_path: 'a.txt' } };

// How many subagents are at work, and their state as a whole.
const summary = (messages: ChatMessage[], live: Step[] | null) => Subagents.summary(Subagents.ofChat(messages, live));

test('a conversation with no subagent has no pill', () => {
  assert.equal(summary([], null), undefined);
  assert.equal(summary([answer([read])], [read]), undefined);
});

test('the subagents working in the turn under way are counted, nested ones too', () => {
  const live = [agent('a', 'running'), agent('b', 'running'), agent('c', 'done'), agent('d', 'running', { parent: 'a' }), read];
  assert.deepEqual(summary([], live), { working: 3, state: 'running' });
});

test('once the turn is over, none is at work, and one that failed shows', () => {
  assert.deepEqual(summary([answer([agent('a', 'done')])], null), { working: 0, state: 'idle' });
  assert.deepEqual(summary([answer([agent('a', 'running')])], null), { working: 0, state: 'idle' });
  assert.deepEqual(summary([answer([agent('a', 'failed'), agent('b', 'done')])], []), { working: 0, state: 'failed' });
});

test('a subagent at work outweighs one that failed, and one you stopped never failed', () => {
  assert.deepEqual(summary([answer([agent('a', 'failed')])], [agent('b', 'running')]), { working: 1, state: 'running' });
  assert.deepEqual(summary([answer([agent('a', 'stopped')])], null), { working: 0, state: 'idle' });
});

// A subagent in the background, after its call returned, in the state claude last said.
function inBackground(id: string, state: NonNullable<ToolStep['agent']>['state'], activity?: string) {
  return agent(id, 'done', { agent: { startedAt: 0, background: true, state, ...(activity && { activity }) } });
}

test('a subagent in the background works after its call returns, and after its turn, until claude says it ended', () => {
  const launched = inBackground('bg', 'working');
  assert.equal(Subagents.agentState(launched, true), 'working');
  assert.equal(Subagents.agentState(launched, false), 'working');
  assert.equal(Subagents.agentState(inBackground('bg', 'failed'), true), 'failed');
  assert.equal(Subagents.agentState(inBackground('bg', 'finished'), false), 'finished');
  // One in the foreground ends with its turn, whatever claude last said.
  const foreground = agent('fg', 'done', { agent: { startedAt: 0, background: false, state: 'working' } });
  assert.equal(Subagents.agentState(foreground, false), 'stopped');
  assert.equal(Subagents.agentState(agent('fg', 'done'), false), 'finished');
});

test('a subagent in the background still at work counts once its turn is over', () => {
  assert.deepEqual(summary([answer([inBackground('bg', 'working')])], null), { working: 1, state: 'running' });
  assert.deepEqual(summary([answer([inBackground('bg', 'finished')])], null), { working: 0, state: 'idle' });
});

test('a subagent in the background shows as claude last said of it, in the answer that took it', () => {
  const user: ChatMessage = { role: 'user', text: 'Go.', at: 0 };
  const other = answer([read]);
  const messages = [user, answer([inBackground('bg', 'working')]), other];
  const now = inBackground('bg', 'working', 'Reading a.txt');
  const shown = Subagents.withAgentCalls(messages, new Map([['bg', now]]));
  assert.equal(shown[1].steps?.[0], now);
  // The rest stay as they were, so the conversation doesn't draw them again.
  assert.equal(shown[0], user);
  assert.equal(shown[2], other);
  assert.equal(Subagents.withAgentCalls(messages, new Map()), messages);
});

test('a chat opens with a subagent saved at work in the background stopped', () => {
  const other = answer([read, inBackground('done', 'finished')]);
  const opened = Subagents.withBackgroundStopped([answer([inBackground('bg', 'working', 'Reading a.txt')]), other]);
  const [stopped] = opened[0].steps ?? [];
  assert.ok(stopped?.type === 'tool');
  assert.equal(stopped.agent?.state, 'stopped');
  assert.equal(stopped.agent?.activity, undefined);
  assert.equal(opened[1], other);
});

test("each subagent has its own steps, and one a subagent started knows its parent", () => {
  const steps = [
    agent('a', 'running'),
    { ...read, id: 'read-a', parent: 'a' },
    agent('b', 'running', { parent: 'a' }),
    agent('c', 'done'),
    { ...read, id: 'read-c', parent: 'c' },
    read,
  ];
  const subagents = Subagents.ofChat([answer([agent('old', 'done')])], steps);
  assert.deepEqual(
    subagents.map((each) => [each.call.id, each.parent, each.live, each.steps.map((step) => step.id)]),
    [
      ['old', null, false, []],
      ['a', null, true, ['read-a', 'b']],
      ['b', 'a', true, []],
      ['c', null, true, ['read-c']],
    ],
  );
});

test('a call saved before the app told agents apart still counts as one', () => {
  const saved: ToolStep = { id: 'old', type: 'tool', tool: 'Task', kind: 'tool', status: 'done', input: {} };
  assert.equal(Subagents.isAgentCall(saved), true);
  assert.equal(Subagents.isAgentCall(read), false);
});
