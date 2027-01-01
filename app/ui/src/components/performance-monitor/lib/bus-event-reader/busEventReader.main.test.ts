// BusEventReader, on a store for the app's own event bus, and on the app's clients of hosts whose
// host servers are in the test's own process, and whose event buses have received what the test has
// them receive (see EventStoringHostServer).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ProcessEventLostEvent } from '../../../../../../host/src/bus-events/processEventLostEvent.ts';
import { BusEventStore } from '../../../../../../host/src/bus-event-store/busEventStore.ts';
import { TempFolder } from '../../../../../../host/src/test-helpers/tempFolder.ts';
import { Wait } from '../../../../../../host/src/test-helpers/wait.ts';
import type { Host } from '../../../../lib/bridge.ts';
import { TestHostClient } from '../../../../lib/host-clients/host-client/testHostClient.main.ts';
import type { ConnectCommand } from '../../../../lib/hostServerConnection.main.ts';
import { MockAccount } from '../../../../lib/mock-hosts/mock-host-server/mockAccount.main.ts';
import { MockHostServer } from '../../../../lib/mock-hosts/mock-host-server/mockHostServer.main.ts';
import { BusEventReader } from './busEventReader.main.ts';
import { EventStoringHostServer } from './eventStoringHostServer.main.ts';

// The time as each test starts. It passes only as the test has it pass.
const NOW = Date.UTC(2026, 11, 26, 12);

// A host server on a host of a kind, which keeps its events in a folder. Both go once the test
// ends.
function eventStoringServer(t: TestContext, kind = 'container', folder = TempFolder.make()) {
  const server = new EventStoringHostServer(folder, kind);
  t.after(() => {
    server.busEvents.close();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  return server;
}

// The app's client of the host whose ID is id, once the app has connected to server there.
async function clientOf(t: TestContext, id: number, server: ConnectCommand) {
  const client = new TestHostClient(async () => server, { id, name: `host ${id}`, address: `host-${id}` });
  t.after(() => client.close());
  await client.connected();
  return client;
}

// The app's client of host, a host of a kind, whose event bus has received an event, and which the
// app reaches as soon as it tries to. It hasn't yet.
function offlineWithEvent(t: TestContext, host: Host, kind: string) {
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  const server = eventStoringServer(t, kind);
  receive(t, server.busEvents, 'claude', 0);
  const client = new TestHostClient(async () => server, host);
  t.after(() => client.close());
  return client;
}

// The app's client of the host whose ID is id, which the app can't reach.
function unreachable(t: TestContext, id: number, linux?: Host['linux']) {
  const client = new TestHostClient(() => Promise.reject(new Error('Nothing answered there.')), { id, name: `host ${id}`, address: `host-${id}`, linux });
  t.after(() => client.close());
  return client;
}

// A host server that keeps its events, on the host whose ID is id, and the app's client of the
// host.
async function hostWithEvents(t: TestContext, id: number) {
  const server = eventStoringServer(t);
  return { server, client: await clientOf(t, id, server) };
}

// The store of the app's own event bus, in a folder, both of which go once the test ends.
function appStore(t: TestContext) {
  const folder = TempFolder.make();
  const store = new BusEventStore(() => folder);
  t.after(() => {
    store.close();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  return store;
}

// Has the bus whose store is store receive an event ms after the test started, which was removed at
// once unless it stays on the bus. Its process's name tells it from the others.
function receive(t: TestContext, store: BusEventStore, process: string, ms: number, stays = false) {
  t.mock.timers.setTime(NOW + ms);
  const event = new ProcessEventLostEvent(process);
  store.received(event);
  if (!stays) store.removed(event);
}

test("puts the events of the app's bus and of every host's in one list, those still on a bus first, then the newest", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  const app = appStore(t);
  const first = await hostWithEvents(t, 1);
  const second = await hostWithEvents(t, 2);
  receive(t, first.server.busEvents, 'the oldest', 0);
  receive(t, second.server.busEvents, 'on the bus', 1000, true);
  receive(t, app, 'older', 2000);
  receive(t, second.server.busEvents, 'newer', 3000);
  receive(t, first.server.busEvents, 'the newest', 4000);
  const reader = new BusEventReader(app, () => [first.client, second.client]);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  const expected = [
    ['2-1', 'on the bus'],
    ['1-2', 'the newest'],
    ['2-2', 'newer'],
    ['app-1', 'older'],
    ['1-1', 'the oldest'],
  ];
  assert.deepEqual(reading?.events.map(({ id, metadata }) => [id, metadata.process]), expected);
});

test('counts the events of every bus, though it gives no more than it was asked for', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  const app = appStore(t);
  const first = await hostWithEvents(t, 1);
  const second = await hostWithEvents(t, 2);
  for (const ms of [0, 1000, 2000]) receive(t, first.server.busEvents, 'claude', ms);
  receive(t, second.server.busEvents, 'claude', 3000, true);
  receive(t, app, 'claude', 500, true);
  const reader = new BusEventReader(app, () => [first.client, second.client]);

  // When
  const reading = await reader.read({ limit: 3 });

  // Then
  assert.deepEqual([reading?.events.map(({ id }) => id), reading?.count, reading?.onBus], [['2-1', 'app-1', '1-3'], 5, 2]);
});

test('gives nothing when the page has seen the reading already', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  const { server, client } = await hostWithEvents(t, 1);
  receive(t, server.busEvents, 'claude', 0);
  const reader = new BusEventReader(appStore(t), () => [client]);
  const seen = (await reader.read({ limit: 100 }))?.revision;

  // When
  const reading = await reader.read({ limit: 100, seen });

  // Then
  assert.equal(reading, null);
});

test("gives a new reading once the app's bus has received another event", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  const app = appStore(t);
  const reader = new BusEventReader(app, () => []);
  receive(t, app, 'claude', 0);
  const seen = (await reader.read({ limit: 100 }))?.revision;
  receive(t, app, 'claude', 1000);

  // When
  const reading = await reader.read({ limit: 100, seen });

  // Then
  assert.deepEqual(reading?.events.map(({ id }) => id), ['app-2', 'app-1']);
});

test("says why the app's own events couldn't be read", async (t) => {
  // Given
  const folder = TempFolder.make();
  // A file where the folder of its events would be, so there can be no database in it.
  fs.writeFileSync(path.join(folder, 'events'), '');
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const reader = new BusEventReader(new BusEventStore(() => path.join(folder, 'events')), () => []);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.match(reading?.problem ?? '', /^Couldn't read the events on the app's event bus: EEXIST/);
});

test('still gives the events of a host that the app can no longer reach, and says so', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
  const { server, client } = await hostWithEvents(t, 1);
  receive(t, server.busEvents, 'claude', 0);
  const reader = new BusEventReader(appStore(t), () => [client]);
  await reader.read({ limit: 100 });
  server.kill();
  await Wait.until(() => client.status() !== 'connected');

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.deepEqual([reading?.events.map(({ id }) => id), reading?.problem], [['1-1'], "Couldn't reach host 1."]);
});

test("names every container and SSH host that the app couldn't reach", async (t) => {
  // Given
  const hosts = [unreachable(t, 1), unreachable(t, 2, { user: 'dev', port: 2222 }), unreachable(t, 3)];
  const reader = new BusEventReader(appStore(t), () => hosts);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.equal(reading?.problem, "Couldn't reach host 1, host 2, and host 3.");
});

test("doesn't try to reach a host that's offline unless it's asked to", async (t) => {
  // Given
  const client = offlineWithEvent(t, TestHostClient.CONTAINER, 'container');
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.deepEqual([reading?.count, reading?.problem], [0, "Couldn't reach build-box."]);
});

test('has the events of a container that was offline once it was asked to try it again', async (t) => {
  // Given
  const client = offlineWithEvent(t, TestHostClient.CONTAINER, 'container');
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100, reconnects: true });

  // Then
  assert.deepEqual([reading?.count, reading?.problem], [1, undefined]);
});

test('has the events of an SSH host that was offline once it was asked to try it again', async (t) => {
  // Given
  const client = offlineWithEvent(t, TestHostClient.SSH_HOST, 'ssh-host');
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100, reconnects: true });

  // Then
  assert.deepEqual([reading?.count, reading?.problem], [1, undefined]);
});

test('gives up on a host that takes longer than 3 seconds to reach', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: NOW });
  const client = new TestHostClient(() => new Promise(() => {}));
  t.after(() => client.close());
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const waiting = reader.read({ limit: 100, reconnects: true });
  t.mock.timers.tick(3000);
  const reading = await waiting;

  // Then
  assert.equal(reading?.problem, "Couldn't reach build-box.");
});

test('has no events of a host whose host server is from before it stored them, which is no problem', async (t) => {
  // Given
  const client = await clientOf(t, 1, new MockHostServer({ account: new MockAccount(), old: true }));
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.deepEqual(reading, { events: [], count: 0, onBus: 0, problem: undefined, revision: reading?.revision });
});

test("says why a host couldn't list its events", async (t) => {
  // Given
  const folder = TempFolder.make();
  // A file where the folder of its events would be, so there can be no database in it.
  fs.writeFileSync(path.join(folder, EventStoringHostServer.EVENTS), '');
  const client = await clientOf(t, 1, eventStoringServer(t, 'container', folder));
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.match(reading?.problem ?? '', /^Couldn't read the events on host 1: EEXIST/);
});

test("doesn't wait longer than 3 seconds for a host that hangs, and says that it couldn't reach it", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: NOW });
  const first = await hostWithEvents(t, 1);
  const second = await hostWithEvents(t, 2);
  receive(t, second.server.busEvents, 'claude', 0);
  first.server.hang();
  const reader = new BusEventReader(appStore(t), () => [first.client, second.client]);

  // When
  const waiting = reader.read({ limit: 100 });
  // The other host has answered by then.
  await new Promise(setImmediate);
  t.mock.timers.tick(3000);
  const reading = await waiting;

  // Then
  assert.deepEqual([reading?.events.map(({ id }) => id), reading?.problem], [['2-1'], "Couldn't reach host 1."]);
});

test('has the events of a host that hung the next time, once it has recovered', async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: NOW });
  const { server, client } = await hostWithEvents(t, 1);
  receive(t, server.busEvents, 'claude', 0);
  server.hang();
  const reader = new BusEventReader(appStore(t), () => [client]);
  const waiting = reader.read({ limit: 100 });
  t.mock.timers.tick(3000);
  await waiting;
  server.recover();

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.deepEqual([reading?.count, reading?.problem], [1, undefined]);
});

test("doesn't say that it couldn't reach a host that answered late, while the local machine's host server still started", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: NOW });
  const { server, client } = await hostWithEvents(t, 1);
  receive(t, server.busEvents, 'claude', 0);
  server.hang();
  const started = Promise.withResolvers<EventStoringHostServer>();
  const local = new TestHostClient(() => started.promise, TestHostClient.LOCAL_MACHINE);
  t.after(() => local.close());
  const reader = new BusEventReader(appStore(t), () => [local, client]);

  // When
  const waiting = reader.read({ limit: 100 });
  t.mock.timers.tick(3000);
  await new Promise(setImmediate);
  server.recover();
  started.resolve(eventStoringServer(t, 'local-machine'));
  const reading = await waiting;

  // Then
  assert.deepEqual([reading?.count, reading?.problem], [1, undefined]);
});

test("has the local machine's events once its host server has started, which a read has it do", async (t) => {
  // Given
  const client = offlineWithEvent(t, TestHostClient.LOCAL_MACHINE, 'local-machine');
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.deepEqual([reading?.count, reading?.problem], [1, undefined]);
});

test("says so when Floqix's host server doesn't start on the local machine", async (t) => {
  // Given
  const client = new TestHostClient(() => Promise.reject(new Error('It has no file.')), TestHostClient.LOCAL_MACHINE);
  t.after(() => client.close());
  const reader = new BusEventReader(appStore(t), () => [client]);

  // When
  const reading = await reader.read({ limit: 100 });

  // Then
  assert.equal(reading?.problem, "Couldn't read the events on your local machine: Floqix's host server there didn't answer.");
});
