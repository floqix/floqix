// Tests for how Add a container and Add a host wait for the host server on a remote host
// (remoteSetup.main.ts), here in a container, with a mock of that host (ScriptedHost) and a clock that the tests
// move on: what it says while there's nothing yet, and how it goes on by itself however the
// container comes up. npm test runs them.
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
  const setup = new RemoteSetup('container', host, told.add);
  t.after(() => setup.stop());
  return { clock, setup, told };
}

test('connects by itself once the container is up, saying what it finds until then', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['no-answer', 'port-closed', 'port-closed', 'open'];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(10_000);
  await running;

  // Then
  assert.deepEqual(told.all, [
    { step: 'look', found: 'looking' },
    { step: 'look', found: 'no-answer' },
    { step: 'look', found: 'port-closed' },
    { step: 'pair' },
    { step: 'connected', reach: REACH, user: 'claude' },
  ]);
});

test("says when it couldn't resolve the hostname, and goes on looking", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['unresolved'];
  const { clock, setup, told } = setupWith(t, host);
  void setup.run();

  // When
  await clock.pass(5000);

  // Then
  assert.deepEqual({ last: told.last(), looks: host.asked.length }, { last: { step: 'look', found: 'unresolved' }, looks: 4 });
});

test('goes on looking for as long as it takes', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = [...Array.from({ length: 2400 }, () => 'no-answer' as const), 'open'];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(61 * 60 * 1000, 500);
  await running;

  // Then
  assert.equal(told.last()?.step, 'connected');
});

test('takes a connection that drops for a container still starting, and tries again', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'dropped' }, { kind: 'dropped' }, { kind: 'paired', reach: REACH, user: 'claude' }];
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
  assert.deepEqual(told.last(), { step: 'look', found: 'unauthorized' });
});

test("says that what's there hasn't authorized the app's key, and pairs once the command has run there", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'refused' }, { kind: 'refused' }, { kind: 'paired', reach: REACH, user: 'claude' }];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(20_000);
  await running;

  // Then
  assert.deepEqual(told.all, [
    { step: 'look', found: 'looking' },
    { step: 'pair' },
    { step: 'look', found: 'unauthorized' },
    { step: 'connected', reach: REACH, user: 'claude' },
  ]);
});

test('waits longer between attempts where it was refused, as an SSH server stops accepting connections from an address that fails often', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'refused' }];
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

test("goes on saying that the command's code has expired, which the container says only once", async (t) => {
  // Given
  const host = new ScriptedHost();
  host.pairings = [{ kind: 'code-expired' }, { kind: 'refused' }];
  const { clock, setup, told } = setupWith(t, host);
  void setup.run();

  // When
  await clock.pass(30_000);

  // Then
  assert.deepEqual(told.last(), { step: 'look', found: 'code-expired' });
});

test('forgets why it was refused once the container is gone, as when the command recreates it', async (t) => {
  // Given
  const host = new ScriptedHost();
  host.looks = ['open', 'port-closed', 'open'];
  host.pairings = [{ kind: 'code-expired' }, { kind: 'dropped' }, { kind: 'paired', reach: REACH, user: 'claude' }];
  const { clock, setup, told } = setupWith(t, host);

  // When
  const running = setup.run();
  await clock.pass(20_000);
  await running;

  // Then
  assert.deepEqual(told.all, [
    { step: 'look', found: 'looking' },
    { step: 'pair' },
    { step: 'look', found: 'code-expired' },
    { step: 'look', found: 'port-closed' },
    { step: 'pair' },
    { step: 'connected', reach: REACH, user: 'claude' },
  ]);
});

test('ends with what went wrong when trying again would change nothing', async (t) => {
  // Given
  const host = new ScriptedHost();
  const problem = { what: 'The container on my-pc is from a newer version of Floqix.', fix: 'Update Floqix, then try again.' };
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
  host.looks = ['no-answer'];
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
