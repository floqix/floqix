// Tests for the words and figures of the chat's map of its subagents (mapText.ts), which
// follow the Claude Code extension for VS Code's. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AgentDetails } from '../../../../lib/bridge.ts';
import type { AgentState } from '../../subagents.ts';
import type { Subagent } from '../../lib/interfaces/Subagent.ts';
import { MapText } from './mapText.ts';

// A subagent in the given state, with the details claude gave of it, or none.
function subagent(state: AgentState, details?: AgentDetails, description: unknown = 'Wait 5 minutes'): Subagent {
  return {
    call: { id: 'call', type: 'tool', tool: 'Agent', kind: 'agent', status: 'done', input: { description }, agent: details },
    steps: [],
    parent: null,
    live: true,
    state,
  };
}

test('times are in seconds under a minute, then in minutes and seconds', () => {
  // Given
  const times = [0, 4999, 60_000, 65 * 60_000 + 3000];

  // When
  const said = times.map(MapText.duration);

  // Then
  assert.deepEqual(said, ['0s', '4s', '1m 0s', '65m 3s']);
});

test('tokens are counted short', () => {
  // Given
  const counts = [512, 24_000, 1_250_000];

  // When
  const said = counts.map(MapText.tokenCount);

  // Then
  assert.deepEqual(said, ['512', '24.0k', '1.3M']);
});

test('a subagent at work counts its time to now, and one that ended, to its end', () => {
  // Given
  // Each subagent, with the time it is now.
  const subagents: [Subagent, number][] = [
    [subagent('working', { startedAt: 1000, tokens: 24_000 }), 7000],
    [subagent('working', { startedAt: 1000 }), 1200],
    [subagent('finished', { startedAt: 0, endedAt: 300_000, tokens: 26_000 }), 999_999],
  ];

  // When
  const figures = subagents.map(([each, now]) => MapText.agentFigures(each, now));

  // Then
  assert.deepEqual(figures, ['6s · 24.0k tokens', '0s', '5m 0s · 26.0k tokens']);
});

test('what is not known, or ended within a second, is left out', () => {
  // Given
  const subagents = [subagent('finished', { startedAt: 0, endedAt: 900, tokens: 800 }), subagent('stopped', { startedAt: 0 }), subagent('finished')];

  // When
  const figures = subagents.map((each) => MapText.agentFigures(each, 5000));

  // Then
  assert.deepEqual(figures, ['800 tokens', '', '']);
});

test('a subagent is named by its description, or else "Agent"', () => {
  // Given
  const subagents = [subagent('working', undefined, '  Look around '), subagent('working', undefined, ''), subagent('working', undefined, 3)];

  // When
  const names = subagents.map(MapText.agentName);

  // Then
  assert.deepEqual(names, ['Look around', 'Agent', 'Agent']);
});

test('the context is said once an answer has said it', () => {
  // Given
  const readings = [{ used: 20_000, window: 200_000 }, undefined];

  // When
  const said = readings.map(MapText.contextText);

  // Then
  assert.deepEqual(said, ['20.0k tokens in context', '']);
});
