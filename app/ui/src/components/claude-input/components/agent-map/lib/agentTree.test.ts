// Tests for the order and nesting of the chat's map of its subagents (agentTree.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AgentDetails, ToolStep } from '../../../../../lib/bridge.ts';
import type { AgentState } from '../../../lib/agent-state/agentState.ts';
import { AgentStates } from '../../../lib/agent-state/agentStates.ts';
import type { Subagent } from '../../../lib/interfaces/Subagent.ts';
import { AgentTree } from './agentTree.ts';
import type { AgentNode } from './interfaces/AgentNode.ts';

// A subagent in the given state, started at startedAt and, when given, ended at endedAt,
// by the subagent whose call is parent, or by Claude.
function subagent(id: string, state: AgentState, details: Partial<AgentDetails> = {}, parent?: string): Subagent {
  const call: ToolStep = {
    id,
    type: 'tool',
    tool: 'Agent',
    kind: 'agent',
    status: state.isWorking() ? 'running' : 'done',
    input: { description: id },
    agent: { startedAt: 0, ...details },
  };
  return { call, steps: [], ...(parent && { parent }), live: true, state };
}

// The tree as the IDs of its subagents, each with those under it.
function ids(nodes: AgentNode[]): unknown[] {
  return nodes.map((node) => (node.children.length > 0 ? [node.subagent.call.id, ids(node.children)] : node.subagent.call.id));
}

test('those at work come first, the first started first', () => {
  // Given
  const subagents = [
    subagent('done', AgentStates.FINISHED, { startedAt: 1, endedAt: 5 }),
    subagent('late', AgentStates.WORKING, { startedAt: 3 }),
    subagent('early', AgentStates.WORKING, { startedAt: 2 }),
  ];

  // When
  const tree = AgentTree.of(subagents);

  // Then
  assert.deepEqual(ids(tree), ['early', 'late', 'done']);
});

test('then those that failed, then the rest, the last to end first', () => {
  // Given
  const subagents = [
    subagent('first', AgentStates.FINISHED, { startedAt: 1, endedAt: 10 }),
    subagent('stopped', AgentStates.STOPPED, { startedAt: 2, endedAt: 30 }),
    subagent('last', AgentStates.FINISHED, { startedAt: 3, endedAt: 20 }),
    subagent('failed', AgentStates.FAILED, { startedAt: 4, endedAt: 5 }),
  ];

  // When
  const tree = AgentTree.of(subagents);

  // Then
  assert.deepEqual(ids(tree), ['failed', 'stopped', 'last', 'first']);
});

test('those whose end is not known come after, the last started first', () => {
  // Given
  const subagents = [
    subagent('a', AgentStates.STOPPED, { startedAt: 1 }),
    subagent('ended', AgentStates.FINISHED, { startedAt: 2, endedAt: 3 }),
    subagent('b', AgentStates.STOPPED, { startedAt: 4 }),
  ];

  // When
  const tree = AgentTree.of(subagents);

  // Then
  assert.deepEqual(ids(tree), ['ended', 'b', 'a']);
});

test('a subagent sits under the subagent that started it, and one whose parent is gone with the rest', () => {
  // Given
  const subagents = [
    subagent('outer', AgentStates.WORKING, { startedAt: 1 }),
    subagent('inner', AgentStates.WORKING, { startedAt: 2 }, 'outer'),
    subagent('orphan', AgentStates.WORKING, { startedAt: 3 }, 'gone'),
  ];

  // When
  const tree = AgentTree.of(subagents);

  // Then
  assert.deepEqual(ids(tree), [['outer', ['inner']], 'orphan']);
});
