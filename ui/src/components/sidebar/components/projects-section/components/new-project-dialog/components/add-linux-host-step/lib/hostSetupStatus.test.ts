// Tests for the line that says where a Linux host's setup has got to (hostSetupStatus.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { LinuxSetupStepId } from '../../../../../../../../../lib/bridge.ts';
import { HostSetupStatus } from './hostSetupStatus.ts';
import { HostSetupSteps } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const HOST: LinuxHost = { address: 'build-box', port: 22 };

// Every step, each done unless the test says otherwise.
function steps(fields: Partial<Record<LinuxSetupStepId, Partial<SetupStep>>>): SetupStep[] {
  return HostSetupSteps.ORDER.map((id) => ({ ...HostSetupSteps.pending(id), state: 'done', elapsed: 1, ...fields[id] }));
}

test('while a step waits on the user, the line says what to do', () => {
  // Given
  const all = steps({ signin: { state: 'needs' } });

  // When
  const line = HostSetupStatus.line(all, HOST);

  // Then
  assert.equal(line, 'Waiting for you: sign in to Claude on build-box.');
});

test('a step that failed stops the setup, and the line says which', () => {
  // Given
  const all = steps({ claude: { state: 'failed' }, service: { state: 'pending' }, signin: { state: 'pending' } });

  // When
  const line = HostSetupStatus.line(all, HOST);

  // Then
  assert.equal(line, "Setup stopped: couldn't install Claude Code.");
});

test('once every step is done, the host is ready', () => {
  // Given
  const all = steps({});

  // When
  const line = HostSetupStatus.line(all, HOST);

  // Then
  assert.equal(line, 'build-box is ready.');
});
