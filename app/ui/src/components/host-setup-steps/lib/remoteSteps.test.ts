// Tests for the steps of connecting to what the command starts on a remote host
// (remoteSteps.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';
import type { HostSetupView } from './HostSetupView.ts';
import { RemoteSteps } from './remoteSteps.ts';

const HOST: HostSetupView = { kind: 'container', address: 'build-box', port: '2222', mount: '', overdue: false };

test('every step waits until there is an address to look at', () => {
  // Given
  const host = HOST;

  // When
  const states = RemoteSteps.of(host).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['pending', 'pending', 'pending']);
});

test('the host is reachable once its port refuses, and the app waits for the container there', () => {
  // Given
  const host: HostSetupView = { ...HOST, remoteSetup: { step: 'look', found: 'port-closed' } };

  // When
  const steps = RemoteSteps.of(host).map(({ state, title }) => ({ state, title }));

  // Then
  assert.deepEqual(steps, [
    { state: SetupStepStates.DONE, title: 'build-box is reachable' },
    { state: SetupStepStates.RUNNING, title: 'Waiting for the container on port 2222' },
    { state: SetupStepStates.PENDING, title: 'Connect to build-box' },
  ]);
});

test('an SSH host waits for its host server', () => {
  // Given
  const host: HostSetupView = { ...HOST, kind: 'ssh-host', remoteSetup: { step: 'look', found: 'port-closed' } };

  // When
  const [, server] = RemoteSteps.of(host);

  // Then
  assert.equal(server.title, 'Waiting for the host server on port 2222');
});

test('once something answers that hasn’t authorized the app’s key, the wait needs the command', () => {
  // Given
  const host: HostSetupView = { ...HOST, remoteSetup: { step: 'look', found: 'unauthorized' } };

  // When
  const [, server] = RemoteSteps.of(host);

  // Then
  assert.equal(server.state, SetupStepStates.NEEDS_INPUT);
});

test('every step is done once the app has connected', () => {
  // Given
  const host: HostSetupView = { ...HOST, remoteSetup: { step: 'connected', reach: 'build-box' } };

  // When
  const states = RemoteSteps.of(host).map((step) => step.state.text);

  // Then
  assert.deepEqual(states, ['done', 'done', 'done']);
});

test('what keeps the app from ever connecting fails the connection, saying what to do', () => {
  // Given
  const problem = { what: "Couldn't connect to build-box.", fix: 'Check that the command ended without an error.' };
  const host: HostSetupView = { ...HOST, remoteSetup: { step: 'failed', problem } };

  // When
  const [, , connect] = RemoteSteps.of(host);

  // Then
  assert.deepEqual(connect, { id: 'connect', state: SetupStepStates.FAILED, title: "Couldn't connect to build-box", fix: problem.fix, command: 'host-server connect' });
});
