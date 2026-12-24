// Tests for the words a Linux host's setup steps are shown with (hostSetupSteps.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { LinuxSetupStepId } from '../../../../../../../../../lib/bridge.ts';
import { HostSetupSteps } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const HOST: LinuxHost = { address: 'build-box', port: 22 };

// A step that hasn't started, but for what the test gives it.
function step(id: LinuxSetupStepId, fields: Partial<SetupStep>): SetupStep {
  return { ...HostSetupSteps.pending(id), elapsed: 0, ...fields };
}

test('a download under way says how much of it has come', () => {
  // Given
  const node = step('node', { state: 'running', version: '24.24.0', progress: 0.42, size: 50 * 1024 * 1024 });

  // When
  const detail = HostSetupSteps.detail(node, HOST);

  // Then
  assert.equal(detail, '21.0 of 50.0 MB');
});

test('Claude Code is looked for before it says it installs it', () => {
  // Given
  const claude = step('claude', { state: 'running', checking: true });

  // When
  const title = HostSetupSteps.title(claude, HOST);

  // Then
  assert.equal(title, 'Looking for Claude Code');
});

test('Claude Code found on the host says it was already installed', () => {
  // Given
  const claude = step('claude', { state: 'found', version: '2.1.353' });

  // When
  const title = HostSetupSteps.title(claude, HOST);

  // Then
  assert.equal(title, 'Claude Code 2.1.353 is already installed');
});

test('a host that has kept the app waiting says what may be wrong', () => {
  // Given
  const reach = step('reach', { state: 'running', elapsed: 6, problem: "build-box didn't respond on port 22." });

  // When
  const detail = HostSetupSteps.detail(reach, HOST);

  // Then
  assert.equal(detail, "Still waiting. build-box didn't respond on port 22.");
});

test('a host that has kept the app waiting for only a moment says nothing is wrong yet', () => {
  // Given
  const reach = step('reach', { state: 'running', elapsed: 2, problem: "build-box didn't respond on port 22." });

  // When
  const detail = HostSetupSteps.detail(reach, HOST);

  // Then
  assert.equal(detail, 'Connecting on port 22');
});

test('a step that something keeps from going on says what, in place of what it does', () => {
  // Given
  const problem = 'build-box accepts no more connections for now.';
  const steps = [step('service', { state: 'running' }), step('service', { state: 'running', problem })];

  // When
  const details = steps.map((each) => HostSetupSteps.detail(each, HOST));

  // Then
  assert.deepEqual(details, ['As a systemd service', problem]);
});

test('signing in to Claude says which user on the host to do it as', () => {
  // Given
  const signIn = step('signin', { state: 'needs', found: 'dev', command: 'claude auth login' });

  // When
  const detail = HostSetupSteps.detail(signIn, HOST);

  // Then
  assert.equal(detail, "Run this command there as dev, and follow its sign-in. The setup continues by itself once you're signed in.");
});

test("the command that authorizes the app is shown again while the host keeps the app waiting, and when it couldn't be verified", () => {
  // Given
  const steps = [
    step('reach', { state: 'running', elapsed: 2 }),
    step('reach', { state: 'running', elapsed: 6 }),
    step('verify', { state: 'failed' }),
    step('claude', { state: 'failed' }),
  ];

  // When
  const asks = steps.map(HostSetupSteps.asksForAccess);

  // Then
  assert.deepEqual(asks, [false, true, true, false]);
});

test('a step has taken as long as it took, one under way as long as it has so far, and one to come no time', () => {
  // Given
  const steps = [
    { ...HostSetupSteps.pending('reach'), started: 1, ended: 3 },
    { ...HostSetupSteps.pending('verify'), started: 3 },
    HostSetupSteps.pending('system'),
  ];

  // When
  const elapsed = HostSetupSteps.at(steps, 7).map((each) => each.elapsed);

  // Then
  assert.deepEqual(elapsed, [2, 4, 0]);
});
