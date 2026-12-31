// Tests for when a run of a host's setup ends by itself (setupRuns.main.ts): with the page that
// asked for it, or as another starts. Each sets the container on the local machine up, waiting
// for Docker, which it looks for every 2 seconds, on a clock that the tests move on. npm test
// runs them.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test, type TestContext } from 'node:test';
import type { LocalSetupState } from '../../../lib/bridge.ts';
import { ScriptedLocalContainer } from '../../../lib/local-container/scriptedLocalContainer.main.ts';
import { SetupTestClock } from '../../../lib/setup-run/setupTestClock.main.ts';
import { SetupRuns } from './setupRuns.main.ts';

// A run under way for page, named name, ended once the test t ends: the container it sets up,
// which has looked for Docker once, and keeps what it's asked.
async function waitingSetup(t: TestContext, clock: SetupTestClock, page: EventEmitter, name = 'first') {
  const container = new ScriptedLocalContainer();
  container.looks = [ScriptedLocalContainer.failing(new Error('Docker is not running.'))];
  SetupRuns.start<LocalSetupState>(name, page, () => {}, (run) => container.setUp(run));
  t.after(() => SetupRuns.stop(name));
  await clock.pass(100);
  return container;
}

test('stops a setup when the page that asked for it reloads', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const page = new EventEmitter();
  const container = await waitingSetup(t, clock, page);

  // When
  page.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false });
  await clock.pass(5000);

  // Then
  assert.deepEqual(container.asked, ['find']);
});

test('goes on when only a frame in the page goes to another page, such as a preview', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const page = new EventEmitter();
  const container = await waitingSetup(t, clock, page);

  // When
  page.emit('did-start-navigation', { isMainFrame: false, isSameDocument: false });
  await clock.pass(5000);

  // Then
  assert.deepEqual(container.asked, ['find', 'find', 'find']);
});

test('stops the setup before as another starts', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const page = new EventEmitter();
  const before = await waitingSetup(t, clock, page, 'before');

  // When
  await waitingSetup(t, clock, page, 'after');
  await clock.pass(5000);

  // Then
  assert.deepEqual(before.asked, ['find']);
});

test('no longer follows the page once the setup has ended', async (t) => {
  // Given
  const clock = new SetupTestClock(t);
  const page = new EventEmitter();
  await waitingSetup(t, clock, page);

  // When
  SetupRuns.stop('first');
  await clock.pass(100);

  // Then
  assert.equal(page.listenerCount('did-start-navigation'), 0);
});
