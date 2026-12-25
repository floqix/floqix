// Tests for setting a Linux host up at the address you give Add a host (hostSetupRun.ts),
// with a main process that only records what it's asked for. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { LinuxSetupState } from '../../../../../../../../../../lib/bridge.ts';
import { HostSetupSteps } from '../hostSetupSteps.ts';
import { HostSetupRun } from './hostSetupRun.ts';
import { RecordingHostSetupBridge } from './recordingHostSetupBridge.ts';

// How long after the last key the run acts on an address, and how long the fields stay once
// it has connected, in ms.
const TYPED_MS = 400;
const CONNECTED_MS = 1000;

// The setup as the main process tells it once the app has verified the host.
const CONNECTED: LinuxSetupState = {
  steps: HostSetupSteps.ORDER.map((id) => (id === 'reach' || id === 'verify' ? { ...HostSetupSteps.pending(id), state: 'done', started: 1, ended: 1 } : HostSetupSteps.pending(id))),
  host: null,
};

// A run under way for the test t, and the main process it asks, with the clock moved by
// hand.
function startRun(t: TestContext) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const bridge = new RecordingHostSetupBridge();
  const run = new HostSetupRun(bridge);
  t.after(run.begin());
  return { run, bridge };
}

// The same, looking for the host at build-box.
function lookingRun(t: TestContext) {
  const { run, bridge } = startRun(t);
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);
  return { run, bridge };
}

test("once you've typed an address, it sets that host up by itself, with the command's code", (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  run.changeAddress('build');
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.asked, [{ address: 'build-box', port: 22, code: run.code }]);
});

test("an address that can't be right says so, and nothing connects to it", (t) => {
  // Given
  const { run, bridge } = startRun(t);

  // When
  run.changeAddress('dev@build-box');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual([run.view().problem?.field, bridge.asked], ['address', []]);
});

test('a change to the port starts over there', (t) => {
  // Given
  const { run, bridge } = lookingRun(t);
  bridge.asked.length = 0;

  // When
  run.changePort('2222');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.asked, ['stop', { address: 'build-box', port: 2222, code: run.code }]);
});

test('copying the command, and then coming back to the window, has it look whether the command has run', (t) => {
  // Given
  const { run, bridge } = lookingRun(t);
  bridge.asked.length = 0;

  // When
  run.commandCopied();
  run.windowFocused();

  // Then
  assert.deepEqual(bridge.asked, ['soon', 'now']);
});

test("coming back to the window before you've copied the command asks for nothing", (t) => {
  // Given
  const { run, bridge } = lookingRun(t);
  bridge.asked.length = 0;

  // When
  run.windowFocused();

  // Then
  assert.deepEqual(bridge.asked, []);
});

test('an address you enter after copying the command is looked at at once, as the command may have run there', (t) => {
  // Given
  const { run, bridge } = startRun(t);
  run.commandCopied();

  // When
  run.changeAddress('build-box');
  t.mock.timers.tick(TYPED_MS);

  // Then
  assert.deepEqual(bridge.asked, [{ address: 'build-box', port: 22, code: run.code }, 'soon', 'now']);
});

test('once it has connected, the fields stay a moment, done, before the setup takes their place', (t) => {
  // Given
  const { run, bridge } = lookingRun(t);

  // When
  bridge.tell(CONNECTED);
  const atOnce = run.view().settingUp;
  t.mock.timers.tick(CONNECTED_MS);

  // Then
  assert.deepEqual([atOnce, run.view().settingUp], [false, true]);
});

// The same, connected to it, and gone back from the setup shown.
function pausedRun(t: TestContext) {
  const { run, bridge } = lookingRun(t);
  bridge.tell(CONNECTED);
  t.mock.timers.tick(CONNECTED_MS);
  bridge.asked.length = 0;
  run.pause();
  return { run, bridge };
}

test('going back from the setup stops it and keeps the address, without connecting again by itself', (t) => {
  // Given
  const { run, bridge } = pausedRun(t);

  // When
  run.windowFocused();
  t.mock.timers.tick(60_000);

  // Then
  const { address, settingUp, stopped } = run.view();
  assert.deepEqual([bridge.asked, address, settingUp, stopped], [['stop'], 'build-box', false, true]);
});

test('Try again, after going back from the setup, sets the same host up again', (t) => {
  // Given
  const { run, bridge } = pausedRun(t);
  bridge.asked.length = 0;

  // When
  run.resume();

  // Then
  assert.deepEqual([bridge.asked, run.view().stopped], [[{ address: 'build-box', port: 22, code: run.code }], false]);
});
