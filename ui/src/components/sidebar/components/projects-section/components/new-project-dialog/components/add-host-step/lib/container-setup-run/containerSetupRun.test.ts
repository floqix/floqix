// Tests for setting a container up at the address you give Add a container
// (containerSetupRun.ts), with a main process that only records what it's asked for. npm
// test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { ContainerSetupRun } from './containerSetupRun.ts';
import { RecordingSetupBridge } from './recordingSetupBridge.ts';

// How long after the last key the run acts on an address, in ms.
const TYPED_MS = 400;

const REMOTE_REACH = 'claude@build-box:2222 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X';

// A run under way for the test t, and the main process it asks, with the clock moved by
// hand.
function startRun(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const bridge = new RecordingSetupBridge();
  const run = new ContainerSetupRun(bridge);
  t.after(run.begin());
  return { run, bridge };
}

test("at the local machine's address, the app starts the container itself", (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, ['local']);
});

test("at any other address, it looks for the container that the command starts there, with the command's code", (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  run.changeAddress('192.168.1.20');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ address: '192.168.1.20', port: 2222, code: run.code }]);
});

test("at the local machine's address on a port you give, it looks for a container there too, as one may be at the end of an SSH tunnel", (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');

  // When
  run.changePort('2223');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.started, [{ address: 'localhost', port: 2223, code: run.code }]);
});

test('it starts nothing for the parts of an address, only once you stop typing', (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  for (const typed of ['1', '127.0', '127.0.0.1', '127.0.0.10']) {
    run.changeAddress(typed);
    t.mock.timers.tick(TYPED_MS - 1);
  }
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual(bridge.started, [{ address: '127.0.0.10', port: 2222, code: run.code }]);
});

test('a change of address stops the setup under way at the one before', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);

  // When
  run.changeAddress('build-box');

  // Then
  assert.deepEqual(bridge.stopped, [0]);
});

test("what a setup says once the address has changed is passed over, as it's of another host", (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('localhost');
  t.mock.timers.tick(TYPED_MS);
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellLocal(0, { step: 'connected', reach: 'localhost' });

  // Then
  const expected = { address: 'build-box', port: '2222', problem: undefined, localSetup: undefined, remoteSetup: { step: 'look', found: 'looking' }, overdue: false };
  assert.deepEqual(run.host(), expected);
});

test('the container on the local machine is reached as localhost, once the app has connected to it', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('127.0.0.1');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellLocal(0, { step: 'connected', reach: 'localhost' });

  // Then
  assert.equal(run.reach(), 'localhost');
});

test('a container on a remote host is reached by the line it was paired with, once the app has connected to it', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // When
  bridge.tellRemote(0, { step: 'connected', reach: REMOTE_REACH });

  // Then
  assert.equal(run.reach(), REMOTE_REACH);
});
