// Tests for the order and nesting of the chat's map of its subagents (agentTree.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AgentDetails } from '../../../../lib/bridge.ts';
import type { AgentCall, AgentState } from '../../subagents.ts';
import type { Subagent } from '../../lib/interfaces/Subagent.ts';
import { AgentTree } from './agentTree.ts';
import type { AgentNode } from './lib/interfaces/AgentNode.ts';

// A subagent in the given state, started at startedAt and, when given, ended at endedAt,
// by the subagent whose call is parent, or by Claude.
function subagent(id: string, state: AgentState, details: Partial<AgentDetails> = {}, parent: string | null = null): Subagent {
  const call: AgentCall = {
    id,
    type: 'tool',
    tool: 'Agent',
    kind: 'agent',
    status: state === 'working' ? 'running' : 'done',
    input: { description: id },
    agent: { startedAt: 0, ...details },
  };
  return { call, steps: [], parent, live: true, state };
}

// The tree as the IDs of its subagents, each with those under it.
function ids(nodes: AgentNode[]): unknown[] {
  return nodes.map((node) => (node.children.length > 0 ? [node.subagent.call.id, ids(node.children)] : node.subagent.call.id));
}

test('those at work come first, the first started first', () => {
  const tree = AgentTree.of([
    subagent('done', 'finished', { startedAt: 1, endedAt: 5 }),
    subagent('late', 'working', { startedAt: 3 }),
    subagent('early', 'working', { startedAt: 2 }),
  ]);
  assert.deepEqual(ids(tree), ['early', 'late', 'done']);
});

test('then those that failed, then the rest, the last to end first', () => {
  const tree = AgentTree.of([
    subagent('first', 'finished', { startedAt: 1, endedAt: 10 }),
    subagent('stopped', 'stopped', { startedAt: 2, endedAt: 30 }),
    subagent('last', 'finished', { startedAt: 3, endedAt: 20 }),
    subagent('failed', 'failed', { startedAt: 4, endedAt: 5 }),
  ]);
  assert.deepEqual(ids(tree), ['failed', 'stopped', 'last', 'first']);
});

test('those whose end is not known come after, the last started first', () => {
  const tree = AgentTree.of([
    subagent('a', 'stopped', { startedAt: 1 }),
    subagent('ended', 'finished', { startedAt: 2, endedAt: 3 }),
    subagent('b', 'stopped', { startedAt: 4 }),
  ]);
  assert.deepEqual(ids(tree), ['ended', 'b', 'a']);
});

test('a subagent sits under the subagent that started it, and one whose parent is gone with the rest', () => {
  const tree = AgentTree.of([
    subagent('outer', 'working', { startedAt: 1 }),
    subagent('inner', 'working', { startedAt: 2 }, 'outer'),
    subagent('orphan', 'working', { startedAt: 3 }, 'gone'),
  ]);
  assert.deepEqual(ids(tree), [['outer', ['inner']], 'orphan']);
});
