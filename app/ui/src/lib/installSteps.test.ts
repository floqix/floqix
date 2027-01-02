// Tests for the steps of installing Claude Code on a container or an SSH host (installSteps.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InstallSteps } from './installSteps.ts';
import { SetupStepStates } from './setup-step-state/setupStepStates.ts';

test('every step waits while there is no host yet', () => {
  // Given
  const state = undefined;

  // When
  const states = InstallSteps.of(false, state).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['pending', 'pending', 'pending', 'pending']);
});

test('looks for Claude Code first', () => {
  // Given
  const state = { step: 'checking' } as const;

  // When
  const states = InstallSteps.of(false, state).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['running', 'pending', 'pending', 'pending']);
});

test('Claude Code that is there already is the only step, found', () => {
  // Given
  const state = { step: 'signed-out' } as const;

  // When
  const steps = InstallSteps.of(false, state);

  // Then
  assert.deepEqual(steps, [{ id: 'look', command: 'claude auth status', state: SetupStepStates.FOUND, title: 'Claude Code is already installed' }]);
});

test("the look for Claude Code fails when claude there couldn't answer, saying why", () => {
  // Given
  const problem = "Couldn't ask claude there whether it's signed in: it said nothing.";
  const state = { step: 'signed-out', problem, unanswered: true } as const;

  // When
  const [look] = InstallSteps.of(false, state);

  // Then
  assert.deepEqual(look, { id: 'look', command: 'claude auth status', state: SetupStepStates.FAILED, title: "Couldn't ask claude there whether it's signed in: it said nothing" });
});

test("nothing is installed yet where claude couldn't answer", () => {
  // Given
  const state = { step: 'signed-out', problem: "Couldn't ask claude there whether it's signed in: it said nothing.", unanswered: true } as const;

  // When
  const installed = InstallSteps.installed(InstallSteps.of(false, state));

  // Then
  assert.equal(installed, false);
});

test("a sign-in that failed leaves Claude Code found, as it's claude that said why", () => {
  // Given
  const state = { step: 'signed-out', problem: 'The sign-in ended before you finished it.' } as const;

  // When
  const states = InstallSteps.of(false, state).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['found']);
});

test('each stage the installer reaches ticks off the ones before it', () => {
  // Given
  const state = { step: 'installing', stage: 'claude-code' } as const;

  // When
  const states = InstallSteps.of(true, state).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['done', 'done', 'running', 'pending']);
});

test('an install that fails fails at the stage it reached, saying why', () => {
  // Given
  const state = { step: 'not-installed', problem: "Couldn't install Claude Code there: Checksum verification failed.", failedAt: 'claude-code' } as const;

  // When
  const failed = InstallSteps.of(true, state).find((step) => step.state === SetupStepStates.FAILED);

  // Then
  assert.deepEqual(failed, { id: 'claude-code', command: undefined, state: SetupStepStates.FAILED, title: "Couldn't install Claude Code there: Checksum verification failed" });
});

test('an install seen to finish stays done while claude is asked whether it is signed in', () => {
  // Given
  const state = { step: 'checking' } as const;

  // When
  const installed = InstallSteps.installed(InstallSteps.of(true, state));

  // Then
  assert.equal(installed, true);
});

test('every step waits again once the app is no longer connected to the host, even after an install there', () => {
  // Given
  const ran = true;

  // When
  const states = InstallSteps.of(ran).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['pending', 'pending', 'pending', 'pending']);
});
