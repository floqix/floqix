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
  assert.equal(MapText.duration(0), '0s');
  assert.equal(MapText.duration(4999), '4s');
  assert.equal(MapText.duration(60_000), '1m 0s');
  assert.equal(MapText.duration(65 * 60_000 + 3000), '65m 3s');
});

test('tokens are counted short', () => {
  assert.equal(MapText.tokenCount(512), '512');
  assert.equal(MapText.tokenCount(24_000), '24.0k');
  assert.equal(MapText.tokenCount(1_250_000), '1.3M');
});

test('a subagent at work counts its time to now, and one that ended, to its end', () => {
  assert.equal(MapText.agentFigures(subagent('working', { startedAt: 1000, tokens: 24_000 }), 7000), '6s · 24.0k tokens');
  assert.equal(MapText.agentFigures(subagent('working', { startedAt: 1000 }), 1200), '0s');
  assert.equal(MapText.agentFigures(subagent('finished', { startedAt: 0, endedAt: 300_000, tokens: 26_000 }), 999_999), '5m 0s · 26.0k tokens');
});

test('what is not known, or ended within a second, is left out', () => {
  assert.equal(MapText.agentFigures(subagent('finished', { startedAt: 0, endedAt: 900, tokens: 800 }), 5000), '800 tokens');
  assert.equal(MapText.agentFigures(subagent('stopped', { startedAt: 0 }), 5000), '');
  assert.equal(MapText.agentFigures(subagent('finished'), 5000), '');
});

test('a subagent is named by its description, or else "Agent"', () => {
  assert.equal(MapText.agentName(subagent('working', undefined, '  Look around ')), 'Look around');
  assert.equal(MapText.agentName(subagent('working', undefined, '')), 'Agent');
  assert.equal(MapText.agentName(subagent('working', undefined, 3)), 'Agent');
});

test('the context is said once an answer has said it', () => {
  assert.equal(MapText.contextText({ used: 20_000, window: 200_000 }), '20.0k tokens in context');
  assert.equal(MapText.contextText(undefined), '');
});
