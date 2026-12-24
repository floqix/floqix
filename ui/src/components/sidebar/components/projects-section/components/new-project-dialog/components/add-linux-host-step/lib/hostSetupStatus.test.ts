// Tests for the line that says where a Linux host's setup has got to (hostSetupStatus.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetupStatus } from './hostSetupStatus.ts';
import { HostSetupSteps, type SetupStepId } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const HOST: LinuxHost = { address: 'build-box', user: 'dev', port: 22 };

// Every step, as a setup reports them, each done unless the test says otherwise.
function steps(fields: Partial<Record<SetupStepId, Partial<SetupStep>>>): SetupStep[] {
  return HostSetupSteps.ORDER.map((id) => ({ id, state: 'done', checking: false, version: null, found: null, problem: null, progress: null, started: 0, elapsed: 1, output: [], attempt: 1, ...fields[id] }));
}

test('while a step waits on the user, the line says what to do', () => {
  // Given
  const all = steps({ signin: { state: 'needs' }, service: { state: 'pending' } });

  // When
  const line = HostSetupStatus.line(all, HOST);

  // Then
  assert.equal(line, 'Waiting for you: Sign Claude in on build-box.');
});

test('a step that failed stops the setup, and the line says which', () => {
  // Given
  const all = steps({ claude: { state: 'failed' }, signin: { state: 'pending' }, service: { state: 'pending' } });

  // When
  const line = HostSetupStatus.line(all, HOST);

  // Then
  assert.equal(line, "Setup stopped: Couldn't install Claude Code.");
});

test('once every step is done, the host is ready', () => {
  // Given
  const all = steps({});

  // When
  const line = HostSetupStatus.line(all, HOST);

  // Then
  assert.equal(line, 'build-box is ready.');
});
