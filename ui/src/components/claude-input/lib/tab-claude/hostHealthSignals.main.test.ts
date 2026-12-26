// Tests for what a chat's claude runs into that says something of how its host is
// (hostHealthSignals.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Host } from '../../../../lib/bridge.ts';
import { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { HostHealthMonitor } from '../../../../lib/host-health-monitor/hostHealthMonitor.main.ts';
import { HostProcessNames } from '../../../../lib/hostProcessNames.main.ts';
import { HostHealthSignals } from './hostHealthSignals.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };

// What watches a host that the app never reaches, which records what it's told rather than act
// on it.
class RecordingMonitor extends HostHealthMonitor {
  readonly signals: string[] = [];

  constructor() {
    super(new HostConnection(HOST, () => Promise.reject(new Error('Never opened.')), new HostProcessNames('0123abcd')), () => {});
  }

  override checkNow() {
    this.signals.push('check now');
  }

  override signInRefused() {
    this.signals.push('sign-in refused');
  }

  override signInWorks() {
    this.signals.push('sign-in works');
  }
}

// The signals of a chat, and what watches its host.
function newSignals() {
  const monitor = new RecordingMonitor();
  return { monitor, signals: new HostHealthSignals(() => monitor) };
}

test('the first request that claude sends again in a turn has the host checked, and no other', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.requestRetried();
  signals.requestRetried();

  // Then
  assert.deepEqual(monitor.signals, ['check now']);
});

test('the first request that claude sends again in the next turn has the host checked again', () => {
  // Given
  const { monitor, signals } = newSignals();
  signals.requestRetried();
  signals.turnEnded(false);

  // When
  signals.requestRetried();

  // Then
  assert.deepEqual(monitor.signals, ['check now', 'check now']);
});

test("a request that fails as the sign-in isn't accepted, or can't be used, says the sign-in is refused", () => {
  // Given
  const { monitor, signals } = newSignals();
  const errors = ['authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'cloud_credential_error'];

  // When
  for (const error of errors) signals.requestFailed(error);

  // Then
  assert.deepEqual(monitor.signals, errors.map(() => 'sign-in refused'));
});

test('a request that fails for another reason says nothing of the sign-in', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  for (const error of ['rate_limit', 'overloaded', 'server_error', 'billing_error', 'model_not_found', 'unknown']) signals.requestFailed(error);

  // Then
  assert.deepEqual(monitor.signals, []);
});

test('a message Claude writes says the sign-in works', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.claudeWrote();

  // Then
  assert.deepEqual(monitor.signals, ['sign-in works']);
});

test('a turn that fails has the host checked', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.turnEnded(true);

  // Then
  assert.deepEqual(monitor.signals, ['check now']);
});

test("a turn that doesn't fail has nothing checked", () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.turnEnded(false);

  // Then
  assert.deepEqual(monitor.signals, []);
});

test('a claude that has exited by itself has the host checked', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.claudeExited();

  // Then
  assert.deepEqual(monitor.signals, ['check now']);
});

test("nothing fails where the app doesn't watch the host", () => {
  // Given
  const signals = new HostHealthSignals(() => undefined);

  // When
  const fail = () => signals.turnEnded(true);

  // Then
  assert.doesNotThrow(fail);
});
