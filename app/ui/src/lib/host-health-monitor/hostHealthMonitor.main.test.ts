// HostHealthMonitor, on the app's connection to a mock host server that says how its host is as
// the test has it (see HealthReportingHostServer). Time passes only as a test has it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import type { HealthReport } from '../../../../host/src/interfaces/HealthReport.ts';
import type { Host, HostHealth } from '../bridge.ts';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import { HostConnection } from '../host-clients/host-client/host-connection/hostConnection.main.ts';
import { HostProcessNames } from '../host-clients/host-client/hostProcessNames.main.ts';
import { HostServerConnection, type ConnectCommand } from '../hostServerConnection.main.ts';
import { RefusedSignIns } from '../refusedSignIns.main.ts';
import { HealthReportingHostServer } from './healthReportingHostServer.main.ts';
import { HostHealthMonitor } from './hostHealthMonitor.main.ts';

const HOST: Host = { id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' };
const NAMES = new HostProcessNames('0123abcd');

const SECOND = 1000;
const MINUTE = 60 * SECOND;

// What the health checks of a host can have found.
const ALL_PASS: HealthReport = { failed: [], secondsAgo: 0 };
const DISK_FULL: HealthReport = { failed: ['disk'], secondsAgo: 0 };
const SIGNED_OUT: HealthReport = { failed: ['claude'], secondsAgo: 0 };

// Lets ms pass in the test t, a second at a time, with what each second brings done before the
// next one.
async function pass(t: TestContext, ms: number) {
  for (const _ of Array.from({ length: ms / SECOND })) {
    t.mock.timers.tick(SECOND);
    await setImmediate();
  }
}

// The hosts where Claude's sign-in was refused, none so far, kept in a folder of the test t's own.
function refusedSignIns(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-refused-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return new RefusedSignIns(folder);
}

// What watches host, which each attempt to reach joins the app to as open does, once the first
// attempt has ended, with each thing it has told, in order. refused has the hosts where
// Claude's sign-in was refused before.
async function watched(t: TestContext, host: Host, open: () => ConnectCommand, refused = refusedSignIns(t)) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const connection = new HostConnection(host, async () => HostServerConnection.open(open(), 'container'), NAMES);
  const told: HostHealth[] = [];
  const monitor = new HostHealthMonitor(connection, refused, (health) => told.push(health));
  t.after(() => monitor.stop());
  t.after(() => connection.close());
  connection.connect();
  await setImmediate();
  return { connection, monitor, told };
}

// The same, for a host whose host server says report of it on each connection, with the host
// server of each connection made so far, and the first of them.
async function reporting(t: TestContext, report: HealthReport | undefined, host = HOST, refused?: RefusedSignIns) {
  const servers: HealthReportingHostServer[] = [];
  const open = () => {
    servers.push(new HealthReportingHostServer(report));
    return servers[servers.length - 1];
  };
  const made = await watched(t, host, open, refused);
  return { ...made, servers, server: servers[0] };
}

test('a host whose health checks all pass is healthy', async (t) => {
  // Given
  const { monitor } = await reporting(t, ALL_PASS);

  // When
  const health = monitor.health();

  // Then
  assert.deepEqual(health, { status: 'healthy', failed: [] });
});

test('a host with a health check that fails is unhealthy, and which one is said', async (t) => {
  // Given
  const { monitor } = await reporting(t, DISK_FULL);

  // When
  const health = monitor.health();

  // Then
  assert.deepEqual(health, { status: 'unhealthy', failed: ['disk'] });
});

test("a host the app can't reach is offline", async (t) => {
  // Given
  const { monitor } = await watched(t, HOST, () => {
    throw new Error('Nothing answered at build-box.');
  });

  // When
  const health = monitor.health();

  // Then
  assert.deepEqual(health, { status: 'offline', failed: [] });
});

test("a host whose health checks haven't run yet is connecting", async (t) => {
  // Given
  const { monitor } = await reporting(t, undefined);

  // When
  const health = monitor.health();

  // Then
  assert.deepEqual(health, { status: 'connecting', failed: [] });
});

test("a host whose health checks hadn't run yet is asked again a second later", async (t) => {
  // Given
  const { server, monitor } = await reporting(t, undefined);
  server.report = ALL_PASS;

  // When
  await pass(t, SECOND);

  // Then
  assert.deepEqual(monitor.health(), { status: 'healthy', failed: [] });
});

test('a host whose host server is from before the health checks is unknown', async (t) => {
  // Given
  const { monitor } = await watched(t, HOST, () => HealthReportingHostServer.old());

  // When
  const health = monitor.health();

  // Then
  assert.deepEqual(health, { status: 'unknown', failed: [] });
});

test('a host is asked how it is every 30 seconds', async (t) => {
  // Given
  const { server } = await reporting(t, ALL_PASS);

  // When
  await pass(t, MINUTE);

  // Then
  // As the app connected, and twice since.
  assert.deepEqual(server.asked, [{}, {}, {}]);
});

test('how a host is is told each time that changes, and only then', async (t) => {
  // Given
  const { server, told } = await reporting(t, ALL_PASS);
  await pass(t, MINUTE);
  server.report = SIGNED_OUT;

  // When
  await pass(t, MINUTE);

  // Then
  const expected: HostHealth[] = [
    { status: 'connecting', failed: [] },
    { status: 'healthy', failed: [] },
    { status: 'unhealthy', failed: ['claude'] },
  ];
  assert.deepEqual(told, expected);
});

test('on the local machine, the host server is told which claude to check', async (t) => {
  // Given
  const local = HostConnection.LOCAL_MACHINE;

  // When
  const { server } = await reporting(t, ALL_PASS, local);

  // Then
  assert.deepEqual(server.asked, [{ claude: ClaudeCommand.forHostServer() }]);
});

test('a host that takes a while to answer once is healthy all along', async (t) => {
  // Given
  const { server, told } = await reporting(t, ALL_PASS);
  server.hang();
  await pass(t, 45 * SECOND);

  // When
  server.recover();
  await pass(t, MINUTE);

  // Then
  assert.deepEqual(told.map(({ status }) => status), ['connecting', 'healthy']);
});

test('a host that nothing comes from any more is offline, half a minute after it was asked', async (t) => {
  // Given
  const { server, monitor } = await reporting(t, ALL_PASS);
  server.hang();

  // When
  await pass(t, MINUTE);

  // Then
  assert.deepEqual(monitor.health(), { status: 'offline', failed: [] });
});

test('the app connects anew to a host that nothing comes from any more', async (t) => {
  // Given
  const { server, told } = await reporting(t, ALL_PASS);
  server.hang();

  // When
  await pass(t, MINUTE + 10 * SECOND);

  // Then
  assert.deepEqual(told.map(({ status }) => status), ['connecting', 'healthy', 'offline', 'connecting', 'healthy']);
});

test("a host that doesn't answer, while what its claudes print still comes, stays as it was", async (t) => {
  // Given
  const { server, told } = await reporting(t, ALL_PASS);
  server.hang();

  // When
  for (const _ of Array.from({ length: 24 })) {
    server.print();
    await pass(t, 5 * SECOND);
  }

  // Then
  assert.deepEqual(told.map(({ status }) => status), ['connecting', 'healthy']);
});

test("the local machine is offline while its host server doesn't answer, and the app stays connected to it", async (t) => {
  // Given
  const { server, connection, monitor } = await reporting(t, ALL_PASS, HostConnection.LOCAL_MACHINE);
  server.hang();

  // When
  await pass(t, 5 * MINUTE);

  // Then
  assert.deepEqual([monitor.health().status, connection.status()], ['offline', 'connected']);
});

test('the local machine is healthy again once its host server answers after all', async (t) => {
  // Given
  const { server, monitor } = await reporting(t, ALL_PASS, HostConnection.LOCAL_MACHINE);
  server.hang();
  await pass(t, 5 * MINUTE);

  // When
  server.recover();
  await pass(t, SECOND);

  // Then
  assert.deepEqual(monitor.health(), { status: 'healthy', failed: [] });
});

test('what a host said before the connection to it dropped no longer counts', async (t) => {
  // Given
  const { servers, monitor } = await reporting(t, undefined);
  servers[0].report = ALL_PASS;
  await pass(t, SECOND);

  // When
  servers[0].kill();
  await pass(t, 3 * SECOND);

  // Then
  assert.deepEqual(monitor.health(), { status: 'connecting', failed: [] });
});

test("a host whose host server couldn't say how it is does once that has been updated", async (t) => {
  // Given
  // The app connects to the old one, and then to the one that takes its place.
  const servers = [HealthReportingHostServer.old(), new HealthReportingHostServer(ALL_PASS)];
  const [old] = servers;
  const { told } = await watched(t, HOST, () => servers.shift() ?? HealthReportingHostServer.old());

  // When
  old.kill();
  await pass(t, 3 * SECOND);

  // Then
  assert.deepEqual(told.map(({ status }) => status), ['connecting', 'unknown', 'offline', 'connecting', 'healthy']);
});

test('checkNow has the host run its health checks before it answers', async (t) => {
  // Given
  const { server, monitor } = await reporting(t, ALL_PASS);

  // When
  monitor.checkNow();
  await setImmediate();

  // Then
  assert.deepEqual(server.asked, [{}, { now: true }]);
});

test('what checkNow finds is told at once', async (t) => {
  // Given
  const { server, monitor } = await reporting(t, ALL_PASS);
  server.report = SIGNED_OUT;

  // When
  monitor.checkNow();
  await setImmediate();

  // Then
  assert.deepEqual(monitor.health(), { status: 'unhealthy', failed: ['claude'] });
});

test("checkNow tries at once to reach a host the app can't reach", async (t) => {
  // Given
  const attempts: string[] = [];
  const { monitor } = await watched(t, HOST, () => {
    attempts.push('build-box');
    throw new Error('Nothing answered at build-box.');
  });

  // When
  monitor.checkNow();

  // Then
  assert.deepEqual(attempts, ['build-box', 'build-box']);
});

test("checkNow has a host the app can't reach run its health checks once the app has connected", async (t) => {
  // Given
  const server = new HealthReportingHostServer(ALL_PASS);
  const servers = [undefined, server];
  const { monitor } = await watched(t, HOST, () => {
    const next = servers.shift();
    if (!next) throw new Error('Nothing answered at build-box.');
    return next;
  });

  // When
  monitor.checkNow();
  await setImmediate();

  // Then
  assert.deepEqual(server.asked, [{}, { now: true }]);
});

test('checkNow has the health checks run once, and not again as the app connects anew', async (t) => {
  // Given
  const { servers, monitor } = await reporting(t, ALL_PASS);
  monitor.checkNow();
  await setImmediate();

  // When
  servers[0].kill();
  await pass(t, 3 * SECOND);

  // Then
  assert.deepEqual(servers[1].asked, [{}]);
});

test('a host where Claude was refused is unhealthy, though its health checks pass', async (t) => {
  // Given
  const { monitor } = await reporting(t, ALL_PASS);

  // When
  monitor.signInRefused();
  await pass(t, MINUTE);

  // Then
  assert.deepEqual(monitor.health(), { status: 'unhealthy', failed: ['claude'] });
});

test("a host where Claude was refused is unhealthy even when its host server can't say how it is", async (t) => {
  // Given
  const { monitor } = await watched(t, HOST, () => HealthReportingHostServer.old());

  // When
  monitor.signInRefused();

  // Then
  assert.deepEqual(monitor.health(), { status: 'unhealthy', failed: ['claude'] });
});

test('a host where Claude was refused is unhealthy still once the app has been opened again', async (t) => {
  // Given
  const refused = refusedSignIns(t);
  refused.add(HOST.id);
  const { monitor } = await reporting(t, ALL_PASS, HOST, refused);

  // When
  const health = monitor.health();

  // Then
  assert.deepEqual(health, { status: 'unhealthy', failed: ['claude'] });
});

test('a host where Claude was refused is remembered for the app that opens next, until its sign-in works', async (t) => {
  // Given
  const refused = refusedSignIns(t);
  const { monitor } = await reporting(t, ALL_PASS, HOST, refused);
  const remembered: boolean[] = [];

  // When
  monitor.signInRefused();
  remembered.push(refused.has(HOST.id));
  monitor.signInWorks();
  remembered.push(refused.has(HOST.id));

  // Then
  assert.deepEqual(remembered, [true, false]);
});

test('the check of claude is named once where it fails and Claude was refused too', async (t) => {
  // Given
  const { monitor } = await reporting(t, SIGNED_OUT);

  // When
  monitor.signInRefused();

  // Then
  assert.deepEqual(monitor.health(), { status: 'unhealthy', failed: ['claude'] });
});

test('a host where Claude was refused is healthy again once its sign-in works', async (t) => {
  // Given
  const { monitor } = await reporting(t, ALL_PASS);
  monitor.signInRefused();

  // When
  monitor.signInWorks();

  // Then
  assert.deepEqual(monitor.health(), { status: 'healthy', failed: [] });
});

test('a host watched no more is asked nothing', async (t) => {
  // Given
  const { server, monitor } = await reporting(t, ALL_PASS);

  // When
  monitor.stop();
  await pass(t, 5 * MINUTE);

  // Then
  assert.deepEqual(server.asked, [{}]);
});

test("nothing is told of a host that's watched no more", async (t) => {
  // Given
  const { servers, monitor, told } = await reporting(t, ALL_PASS);
  monitor.stop();

  // When
  servers[0].kill();
  await pass(t, MINUTE);

  // Then
  assert.deepEqual(told.map(({ status }) => status), ['connecting', 'healthy']);
});
