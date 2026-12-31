// Tests for how a remote host is set up for Add a container, Add a host and Reconnect
// (remoteHost.main.ts), by waiting for the host server there, here in a container, with a mock
// of that host (ScriptedRemoteHost) and a clock that the tests move on: what it says while
// there's nothing yet, how it goes on by itself however the container comes up, and when a
// host the app has already takes no pairing. npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { RemoteSetupState } from '../../../../lib/bridge.ts';
import { SetupRun } from '../../../../lib/setup-run/setupRun.main.ts';
import { SetupTestClock } from '../../../../lib/setup-run/setupTestClock.main.ts';
import { ToldStates } from '../../../../lib/setup-run/toldStates.main.ts';
import { ScriptedRemoteHost } from './scriptedRemoteHost.main.ts';
import { ClosedPort } from './port-answer/closedPort.main.ts';
import { NoAnswer } from './port-answer/noAnswer.main.ts';
import { OpenPort } from './port-answer/openPort.main.ts';
import { UnresolvedHostname } from './port-answer/unresolvedHostname.main.ts';
import { DroppedOutcome } from './connect-outcome/droppedOutcome.main.ts';
import { RefusedOutcome } from './connect-outcome/refusedOutcome.main.ts';
import { CodeExpiredOutcome } from './connect-outcome/codeExpiredOutcome.main.ts';
import { UnknownHostOutcome } from './connect-outcome/unknownHostOutcome.main.ts';
import { FailedOutcome } from './connect-outcome/failedOutcome.main.ts';
import { PairedOutcome } from './connect-outcome/pairedOutcome.main.ts';

const REACH = 'claude@my-pc:2222 ssh-ed25519 AAAA';

// A run of a setup, what it tells, and what ends it, which it is once the test t ends, on a
// clock that the test moves on.
function runOn(t: TestContext) {
  const clock = new SetupTestClock(t);
  const told = new ToldStates<RemoteSetupState>();
  const ending = new AbortController();
  t.after(() => ending.abort());
  return { clock, told, ending, run: new SetupRun(told.add, ending.signal) };
}

test('connects by itself once the container is up, saying what it finds until then', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.looks = [new NoAnswer(), new ClosedPort(), new ClosedPort(), new OpenPort()];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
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
  const host = new ScriptedRemoteHost();
  host.looks = [new UnresolvedHostname()];
  const { clock, told, run } = runOn(t);
  void host.setUp(run);

  // When
  await clock.pass(5000);

  // Then
  assert.deepEqual({ last: told.last(), looks: host.lookedAt.length }, { last: { step: 'look', found: 'unresolved' }, looks: 4 });
});

test('goes on looking for as long as it takes', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.looks = [...Array.from({ length: 2400 }, () => new NoAnswer()), new OpenPort()];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
  await clock.pass(61 * 60 * 1000, 500);
  await running;

  // Then
  assert.equal(told.last()?.step, 'connected');
});

test('takes a connection that drops for a container still starting, and tries again', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.pairings = [new DroppedOutcome(), new DroppedOutcome(), new PairedOutcome(REACH, 'claude')];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
  await clock.pass(5000);
  await running;

  // Then
  assert.deepEqual(told.steps(), ['look', 'pair', 'connected']);
});

test("says that something else is there once the connection has dropped for longer than the container takes to start", async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.pairings = [new DroppedOutcome()];
  const { clock, told, run } = runOn(t);
  void host.setUp(run);

  // When
  await clock.pass(20_000);

  // Then
  assert.deepEqual(told.last(), { step: 'look', found: 'unauthorized' });
});

test("says that what's there hasn't authorized the app's key, and pairs once the command has run there", async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.pairings = [new RefusedOutcome(), new RefusedOutcome(), new PairedOutcome(REACH, 'claude')];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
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
  const host = new ScriptedRemoteHost();
  host.pairings = [new RefusedOutcome()];
  const { clock, run } = runOn(t);
  void host.setUp(run);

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
  const host = new ScriptedRemoteHost();
  host.pairings = [new CodeExpiredOutcome(), new RefusedOutcome()];
  const { clock, told, run } = runOn(t);
  void host.setUp(run);

  // When
  await clock.pass(30_000);

  // Then
  assert.deepEqual(told.last(), { step: 'look', found: 'code-expired' });
});

test('forgets why it was refused once the container is gone, as when the command recreates it', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.looks = [new OpenPort(), new ClosedPort(), new OpenPort()];
  host.pairings = [new CodeExpiredOutcome(), new DroppedOutcome(), new PairedOutcome(REACH, 'claude')];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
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

test('connects to a host that still knows the app without pairing with it, once it answers', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.looks = [new NoAnswer(), new OpenPort()];
  host.reconnections = [new DroppedOutcome(), new PairedOutcome(REACH)];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
  await clock.pass(10_000);
  await running;

  // Then
  const states = [
    { step: 'look', found: 'looking' },
    { step: 'look', found: 'no-answer' },
    { step: 'pair' },
    { step: 'connected', reach: REACH, user: undefined },
  ];
  assert.deepEqual({ told: told.all, pairings: host.pairedAt.length }, { told: states, pairings: 0 });
});

test("doesn't pair where the app's key is refused, as each log in that fails has an SSH server refuse the app for longer", async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.reconnections = [new RefusedOutcome(), new RefusedOutcome(), new PairedOutcome(REACH)];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
  await clock.pass(20_000);
  await running;

  // Then
  const expected = { steps: ['look', 'pair', 'look', 'connected'], reconnections: 3, pairings: 0 };
  assert.deepEqual({ steps: told.steps(), reconnections: host.reconnectedAt.length, pairings: host.pairedAt.length }, expected);
});

test('pairs with a host that proves another key than the one the app has, which it tries once', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.pairings = [new RefusedOutcome(), new RefusedOutcome(), new PairedOutcome(REACH, 'claude')];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
  await clock.pass(20_000);
  await running;

  // Then
  const expected = { last: 'connected', reconnections: 1, pairings: 3 };
  assert.deepEqual({ last: told.last()?.step, reconnections: host.reconnectedAt.length, pairings: host.pairedAt.length }, expected);
});

test('tries the key the app has again once something else answers there', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.looks = [new OpenPort(), new ClosedPort(), new OpenPort()];
  host.reconnections = [new UnknownHostOutcome(), new PairedOutcome(REACH)];
  host.pairings = [new RefusedOutcome()];
  const { clock, told, run } = runOn(t);

  // When
  const running = host.setUp(run);
  await clock.pass(20_000);
  await running;

  // Then
  assert.deepEqual({ last: told.last()?.step, pairings: host.pairedAt.length }, { last: 'connected', pairings: 1 });
});

test('ends with what went wrong when trying again would change nothing', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  const problem = { what: 'The container on my-pc is from a newer version of Floqix.', fix: 'Update Floqix, then try again.' };
  host.pairings = [new FailedOutcome(problem)];
  const { told, run } = runOn(t);

  // When
  await host.setUp(run);

  // Then
  assert.deepEqual(told.last(), { step: 'failed', problem });
});

test('stops looking, and tells nothing more, once it is stopped', async (t) => {
  // Given
  const host = new ScriptedRemoteHost();
  host.looks = [new NoAnswer()];
  const { clock, told, ending, run } = runOn(t);
  const running = host.setUp(run);
  await clock.pass(2000);
  const before = { looks: host.lookedAt.length, told: told.all.length };

  // When
  ending.abort();
  await clock.pass(60_000);
  await running;

  // Then
  assert.deepEqual({ looks: host.lookedAt.length, told: told.all.length }, before);
});
