// Tests for how Add a container waits for the container on another computer
// (remoteSetup.main.ts), with a stand-in for that computer (ScriptedHost) and a clock that
// the tests move on: what it says while there's nothing yet, and how it goes on by itself
// however the container comes up. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { RemoteSetupState } from '../../../../../../../../../../lib/bridge.ts';
import { SetupTestClock } from '../setupTestClock.main.ts';
import { ToldStates } from '../toldStates.main.ts';
import { RemoteSetup } from './remoteSetup.main.ts';
import { ScriptedHost } from './scriptedHost.main.ts';

const REACH = 'claude@my-pc:2222 ssh-ed25519 AAAA';

// A wait for the container on host, and what it tells, stopped once the test t ends.
function setupWith(t: TestContext, host: ScriptedHost) {
  const clock = new SetupTestClock(t);
  const told = new ToldStates<RemoteSetupState>();
  const setup = new RemoteSetup(host, told.add);
  t.after(() => setup.stop());
  return { clock, setup, told };
}

test('connects by itself once the container is up, saying what it finds until then', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['none', 'closed', 'closed', 'open'];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(10_000);
  await running;

  // Then
  assert.deepEqual(told.all, [
    { step: 'look', found: 'looking' },
    { step: 'look', found: 'nothing' },
    { step: 'look', found: 'computer' },
    { step: 'pair' },
    { step: 'connected', reach: REACH },
  ]);
});

test('says when the network knows no computer by that name, and goes on looking', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['unknown-name'];
  const { clock, setup, told } = setupWith(t, host);
  void setup.run();

  // When
  await clock.pass(5000);

  // Then
  assert.deepEqual({ last: told.last(), looks: host.asked.length }, { last: { step: 'look', found: 'unknown' }, looks: 4 });
});

test('goes on looking for as long as it takes', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = [...Array.from({ length: 2400 }, () => 'none' as const), 'open'];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(61 * 60 * 1000);
  await running;

  // Then
  assert.equal(told.last()?.step, 'connected');
});

test('takes a connection that drops for a container still starting, and tries again', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'dropped' }, { kind: 'dropped' }, { kind: 'paired', reach: REACH }];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(5000);
  await running;

  // Then
  assert.deepEqual(told.steps(), ['look', 'pair', 'connected']);
});

test("says that something else is there once the connection has dropped for longer than the container takes to start", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'dropped' }];
  const { clock, setup, told } = setupWith(t, host);
  void setup.run();

  // When
  await clock.pass(20_000);

  // Then
  assert.deepEqual(told.last(), { step: 'look', found: 'stranger' });
});

test("says that what's there doesn't let the app in, and pairs once the command has run there", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'turned-away' }, { kind: 'turned-away' }, { kind: 'paired', reach: REACH }];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(20_000);
  await running;

  // Then
  assert.deepEqual(told.all, [
    { step: 'look', found: 'looking' },
    { step: 'pair' },
    { step: 'look', found: 'stranger' },
    { step: 'connected', reach: REACH },
  ]);
});

test('waits longer between tries where it was turned away, as an SSH server shuts out who fails often', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'turned-away' }];
  const { clock, setup } = setupWith(t, host);
  void setup.run();

  // When
  await clock.pass(30_000);

  // Then
  assert.deepEqual(
    host.betweenPairings().map((ms) => ms >= 7000),
    [true, true, true, true],
  );
});

test("goes on saying that the command's code has lapsed, which the container says only once", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'lapsed' }, { kind: 'turned-away' }];
  const { clock, setup, told } = setupWith(t, host);
  void setup.run();

  // When
  await clock.pass(30_000);

  // Then
  assert.deepEqual(told.last(), { step: 'look', found: 'lapsed' });
});

test('forgets what turned it away once the container is gone, as when the command makes it again', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['open', 'closed', 'open'];
  host.pairings = [{ kind: 'lapsed' }, { kind: 'dropped' }, { kind: 'paired', reach: REACH }];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(20_000);
  await running;

  // Then
  assert.deepEqual(told.all, [
    { step: 'look', found: 'looking' },
    { step: 'pair' },
    { step: 'look', found: 'lapsed' },
    { step: 'look', found: 'computer' },
    { step: 'pair' },
    { step: 'connected', reach: REACH },
  ]);
});

test('ends with what went wrong when trying again would change nothing', async (t) => {
  // Given
  const host = new ScriptedHost();
  const problem = { what: 'The container on my-pc is from a newer version of Floqix.', fix: 'Update Floqix on this computer, then try again.' };
  host.pairings = [{ kind: 'failed', problem }];
  const { setup, told } = setupWith(t, host);

  // When
  await setup.run();

  // Then
  assert.deepEqual(told.last(), { step: 'failed', problem });
});

test('stops looking, and tells nothing more, once it is stopped', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['none'];
  const { clock, setup, told } = setupWith(t, host);
  const running = setup.run();
  await clock.pass(2000);
  const before = { looks: host.asked.length, told: told.all.length };

  // When
  setup.stop();
  await clock.pass(60_000);
  await running;

  // Then
  assert.deepEqual({ looks: host.asked.length, told: told.all.length }, before);
});
