// Tests for when a container's setup ends by itself (setupUnderWay.main.ts): with the page
// that asked for it, or as another starts. Each is a setup on the local machine that waits
// for Docker, which it looks for every 2 seconds, on a clock that the tests move on. npm
// test runs them.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test, type TestContext } from 'node:test';
import { LocalSetup } from './local-setup/localSetup.main.ts';
import { ScriptedLocalContainer } from '../../../../lib/local-container/scriptedLocalContainer.main.ts';
import { SetupTestClock } from './setupTestClock.main.ts';
import { SetupUnderWay } from './setupUnderWay.main.ts';

// A setup under way for page, named name, that has looked for Docker once, and the container
// that keeps what it asks, stopped once the test t ends.
async function waitingSetup(t: TestContext, clock: SetupTestClock, page: EventEmitter, name = 'first') {
  const container = new ScriptedLocalContainer();
  container.looks = [ScriptedLocalContainer.failing(new Error('Docker is not running.'))];
  SetupUnderWay.start(name, new LocalSetup(container, () => {}), page);
  t.after(() => SetupUnderWay.stop(name));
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
  SetupUnderWay.stop('first');
  await clock.pass(100);

  // Then
  assert.equal(page.listenerCount('did-start-navigation'), 0);
});
