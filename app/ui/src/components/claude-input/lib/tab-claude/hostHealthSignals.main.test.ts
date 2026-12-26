// Tests for what a chat's claude runs into that says something of how its host is
// (hostHealthSignals.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import os from 'node:os';
import { test } from 'node:test';
import type { Host } from '../../../../lib/bridge.ts';
import { HostConnection } from '../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostHealthMonitor } from '../../../../lib/host-health-monitor/hostHealthMonitor.main.ts';
import { ClaudeSignIn } from '../../../../lib/host-sign-ins/claude-sign-in/claudeSignIn.main.ts';
import { HostProcessNames } from '../../../../lib/host-clients/host-client/hostProcessNames.main.ts';
import { RefusedSignIns } from '../../../../lib/refusedSignIns.main.ts';
import { HostHealthSignals } from './hostHealthSignals.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };

// What watches a host that the app never reaches, which records what it's told rather than act
// on it, so it never writes to the folder it's given.
class RecordingMonitor extends HostHealthMonitor {
  readonly signals: string[] = [];

  constructor() {
    super(new HostConnection(HOST, () => Promise.reject(new Error('Never opened.')), new HostProcessNames('0123abcd')), new RefusedSignIns(os.tmpdir()), () => {});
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

// Claude's sign-in on a host that the app never reaches, which records what it's told rather
// than act on it, so it never writes to the folder it's given either.
class RecordingSignIn extends ClaudeSignIn {
  readonly signals: string[] = [];

  constructor() {
    super(new HostConnection(HOST, () => Promise.reject(new Error('Never opened.')), new HostProcessNames('0123abcd')), new RefusedSignIns(os.tmpdir()), () => {}, () => {});
  }

  override signedOut() {
    this.signals.push('signed out');
  }

  override works() {
    this.signals.push('works');
  }
}

// The signals of a chat, what watches its host, and Claude's sign-in there.
function newSignals() {
  const monitor = new RecordingMonitor();
  const signIn = new RecordingSignIn();
  return { monitor, signIn, signals: new HostHealthSignals(() => monitor, () => signIn) };
}

test('a request that nothing comes back for has the host checked, once while claude goes on sending it', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.requestUnanswered();
  signals.requestUnanswered();

  // Then
  assert.deepEqual(monitor.signals, ['check now']);
});

test('Claude answering once nothing came from the API has the host checked again', () => {
  // Given
  const { monitor, signals } = newSignals();
  signals.requestUnanswered();

  // When
  signals.claudeWrote();
  signals.claudeWrote();

  // Then
  assert.deepEqual(monitor.signals, ['check now', 'sign-in works', 'check now', 'sign-in works']);
});

test('a request that nothing comes back for later in the same turn has the host checked too', () => {
  // Given
  const { monitor, signals } = newSignals();
  signals.requestUnanswered();
  signals.claudeWrote();

  // When
  signals.requestUnanswered();

  // Then
  assert.deepEqual(monitor.signals, ['check now', 'sign-in works', 'check now', 'check now']);
});

test('a request that nothing comes back for in the next turn has the host checked too', () => {
  // Given
  const { monitor, signals } = newSignals();
  signals.requestUnanswered();
  signals.turnEnded(false);

  // When
  signals.requestUnanswered();

  // Then
  assert.deepEqual(monitor.signals, ['check now', 'check now']);
});

test('an error that the API answers with has nothing checked, however often claude sends the request again', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  for (const attempt of [1, 2, 3]) signals.requestRejected('overloaded', attempt);

  // Then
  assert.deepEqual(monitor.signals, []);
});

test('a request refused once says nothing of the sign-in, as claude renews it when it has expired', () => {
  // Given
  const { monitor, signals } = newSignals();

  // When
  signals.requestRejected('authentication_failed', 1);

  // Then
  assert.deepEqual(monitor.signals, []);
});

test('a request refused again says the sign-in is refused, while claude still sends it again', () => {
  // Given
  const { monitor, signals } = newSignals();
  signals.requestRejected('authentication_failed', 1);

  // When
  signals.requestRejected('authentication_failed', 2);

  // Then
  assert.deepEqual(monitor.signals, ['sign-in refused']);
});

test('requests of several subagents that are each refused once say nothing of the sign-in', () => {
  // Given
  const { monitor, signals } = newSignals();
  signals.requestRejected('authentication_failed', 1);

  // When
  signals.requestRejected('authentication_failed', 1);

  // Then
  assert.deepEqual(monitor.signals, []);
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

test('a refused request counts Claude as signed out there', () => {
  // Given
  const { signIn, signals } = newSignals();

  // When
  signals.requestFailed('authentication_failed');

  // Then
  assert.deepEqual(signIn.signals, ['signed out']);
});

test('a request that fails for another reason leaves the sign-in there as it was', () => {
  // Given
  const { signIn, signals } = newSignals();

  // When
  signals.requestFailed('overloaded');

  // Then
  assert.deepEqual(signIn.signals, []);
});

test('a message Claude writes counts Claude as signed in there', () => {
  // Given
  const { signIn, signals } = newSignals();

  // When
  signals.claudeWrote();

  // Then
  assert.deepEqual(signIn.signals, ['works']);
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
  const signals = new HostHealthSignals(() => undefined, () => undefined);

  // When
  const fail = () => signals.turnEnded(true);

  // Then
  assert.doesNotThrow(fail);
});
