// Tests for the words a Linux host's setup steps are shown with (hostSetupSteps.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetupSteps, type SetupStepId } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const HOST: LinuxHost = { address: 'build-box', user: 'dev', port: 22 };

// A step, as a setup reports it, with what the test gives it.
function step(id: SetupStepId, fields: Partial<SetupStep>): SetupStep {
  return { id, state: 'pending', checking: false, version: null, found: null, problem: null, progress: null, started: 0, elapsed: 0, output: [], attempt: 1, ...fields };
}

test('a download under way says how much of it has come', () => {
  // Given
  const node = step('node', { state: 'running', version: '24.13.0', progress: 0.42 });

  // When
  const detail = HostSetupSteps.detail(node, HOST);

  // Then
  assert.equal(detail, '12.5 of 29.8 MB');
});

test('Claude Code found on the host says it was already installed', () => {
  // Given
  const claude = step('claude', { state: 'found', version: '2.1.353' });

  // When
  const title = HostSetupSteps.title(claude, HOST);

  // Then
  assert.equal(title, 'Claude Code 2.1.353 is already installed');
});

test('a host that has kept the app waiting is asked to run the line', () => {
  // Given
  const reach = step('reach', { state: 'running', elapsed: 6 });

  // When
  const detail = HostSetupSteps.detail(reach, HOST);

  // Then
  assert.equal(detail, "Still waiting. Run the line on build-box if you haven't yet, and check that this computer can reach it on port 22.");
});

test('the sign-in asks the user to run claude on the host while it waits on them', () => {
  // Given
  const signin = step('signin', { state: 'needs' });

  // When
  const command = HostSetupSteps.command(signin, HOST);

  // Then
  assert.equal(command, 'claude');
});

test('the warning gives the command that keeps the server running after logging out', () => {
  // Given
  const service = step('service', { state: 'warning' });

  // When
  const command = HostSetupSteps.command(service, HOST);

  // Then
  assert.equal(command, 'sudo loginctl enable-linger dev');
});
