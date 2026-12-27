// Tests for the words and figures of the chat's map of its subagents (mapText.ts), which
// follow the Claude Code extension for VS Code's. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AgentDetails, Step, TextStep, ToolStep } from '../../../lib/bridge.ts';
import type { AgentState } from './agent-state/agentState.ts';
import { AgentStates } from './agent-state/agentStates.ts';
import type { Subagent } from './interfaces/Subagent.ts';
import { MapText } from './mapText.ts';

// A subagent in the given state, with the details claude gave of it, or none.
function subagent(state: AgentState, details?: AgentDetails, description: unknown = 'Wait 5 minutes'): Subagent {
  return {
    call: { id: 'call', type: 'tool', tool: 'Agent', kind: 'agent', status: 'done', input: { description }, agent: details },
    steps: [],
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
    [subagent(AgentStates.WORKING, { startedAt: 1000, tokens: 24_000 }), 7000],
    [subagent(AgentStates.WORKING, { startedAt: 1000 }), 1200],
    [subagent(AgentStates.FINISHED, { startedAt: 0, endedAt: 300_000, tokens: 26_000 }), 999_999],
  ];

  // When
  const figures = subagents.map(([each, now]) => MapText.agentFigures(each, now));

  // Then
  assert.deepEqual(figures, ['6s · 24.0k tokens', '0s', '5m 0s · 26.0k tokens']);
});

test('what is not known, or ended within a second, is left out', () => {
  // Given
  const subagents = [subagent(AgentStates.FINISHED, { startedAt: 0, endedAt: 900, tokens: 800 }), subagent(AgentStates.STOPPED, { startedAt: 0 }), subagent(AgentStates.FINISHED)];

  // When
  const figures = subagents.map((each) => MapText.agentFigures(each, 5000));

  // Then
  assert.deepEqual(figures, ['800 tokens', '', '']);
});

test('a subagent is named by its description, or else "Agent"', () => {
  // Given
  const subagents = [subagent(AgentStates.WORKING, undefined, '  Look around '), subagent(AgentStates.WORKING, undefined, ''), subagent(AgentStates.WORKING, undefined, 3)];

  // When
  const names = subagents.map(MapText.agentName);

  // Then
  assert.deepEqual(names, ['Look around', 'Agent', 'Agent']);
});

test("a subagent's facts are its state, type and model, and where it works", () => {
  // Given
  const working = subagent(AgentStates.WORKING, { startedAt: 0, type: 'general-purpose', model: 'Opus 5.5', background: false });

  // When
  const facts = MapText.agentFacts(working);

  // Then
  assert.equal(facts, 'Working · general-purpose · Opus 5.5 · foreground');
});

test("a subagent's facts leave out what claude has not said", () => {
  // Given
  const subagents = [subagent(AgentStates.FINISHED), subagent(AgentStates.FAILED, { startedAt: 0, background: true })];

  // When
  const facts = subagents.map(MapText.agentFacts);

  // Then
  assert.deepEqual(facts, ['Finished', 'Failed · background']);
});

test("a subagent's prompt ends in an ellipsis when the app kept only its start", () => {
  // Given
  const prompts = [{ prompt: 'Look around' }, { prompt: 'Look', promptCut: true }, { prompt: '' }, {}];
  const subagents = prompts.map((input) => ({ ...subagent(AgentStates.WORKING), call: { ...subagent(AgentStates.WORKING).call, input } }));

  // When
  const said = subagents.map(MapText.agentPrompt);

  // Then
  assert.deepEqual(said, ['Look around', 'Look…', '', '']);
});

test('why a subagent failed is what its call answered, once it has failed', () => {
  // Given
  const answered = (state: AgentState) => ({ ...subagent(state), call: { ...subagent(state).call, result: '  Timed out\n' } });
  const subagents = [answered(AgentStates.FAILED), answered(AgentStates.FINISHED)];

  // When
  const said = subagents.map(MapText.agentFailure);

  // Then
  assert.deepEqual(said, ['Timed out', '']);
});

test("a finished subagent's report is the last thing it said", () => {
  // Given
  const looking: TextStep = { id: 'a', type: 'text', text: 'Looking.' };
  const read: ToolStep = { id: 'b', type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: {} };
  const found: TextStep = { id: 'c', type: 'text', text: 'Found it.' };
  const steps: Step[] = [looking, read, found];
  const subagents = [{ ...subagent(AgentStates.FINISHED), steps }, { ...subagent(AgentStates.WORKING), steps }];

  // When
  const reports = subagents.map((each) => MapText.agentReport(each)?.text);

  // Then
  assert.deepEqual(reports, ['Found it.', undefined]);
});

test('the count of tool calls says how many are shown, when claude says of more', () => {
  // Given
  // How many are shown, how many claude says were made, and whether the subagent works.
  const counts = [
    { shown: 3, working: false },
    { shown: 3, made: 14, working: false },
    { shown: 3, made: 13, working: true },
    { shown: 3, made: 14, working: true },
  ];

  // When
  const said = counts.map(({ shown, made, working }) => MapText.callCount(shown, working, made));

  // Then
  assert.deepEqual(said, ['3', '3 of 14 shown', '3', '3 of 14 shown']);
});

test('the context is said once an answer has said it', () => {
  // Given
  const readings = [{ used: 20_000, window: 200_000 }, undefined];

  // When
  const said = readings.map(MapText.contextText);

  // Then
  assert.deepEqual(said, ['20.0k tokens in context', '']);
});
