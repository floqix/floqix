// Tests for the store of the events that an event bus has received (busEventStore.ts), each with
// a database of its own, in a folder of its own. What the bus tells the store, and when, is in
// event-bus/eventBus.test.ts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test, type TestContext } from 'node:test';
import { MessageReceivedEvent } from '../bus-events/messageReceivedEvent.ts';
import { ProcessEventLostEvent } from '../bus-events/processEventLostEvent.ts';
import { SessionStateChangedEvent } from '../bus-events/sessionStateChangedEvent.ts';
import { BusEventStore } from './busEventStore.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';

// The time as each test starts. It passes only as the test has it pass.
const NOW = Date.UTC(2026, 11, 26, 12);

function mockTime(t: TestContext) {
  t.mock.timers.enable({ apis: ['Date'], now: NOW });
}

// A folder that goes once the test ends, and with it, the stores there that the test has open. One
// can be given the folder in another way (where).
function dataFolder(t: TestContext) {
  const folder = TempFolder.make();
  const stores: BusEventStore[] = [];
  t.after(() => {
    for (const store of stores) store.close();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  const open = (log?: (message: string) => void, where = () => folder) => {
    const store = new BusEventStore(where, log);
    stores.push(store);
    return store;
  };
  return { folder, open };
}

// Has store take in an event that was received ms after the test started, and was removed at once
// unless it stays on the bus. Its process's name tells it from the others.
function receive(t: TestContext, store: BusEventStore, process: string, ms: number, stays = false) {
  t.mock.timers.setTime(NOW + ms);
  const event = new ProcessEventLostEvent(process);
  store.received(event);
  if (!stays) store.removed(event);
  return event;
}

// The processes of the events that store lists, which tell them apart.
function processesIn(store: BusEventStore, limit = 100) {
  return store.list(limit)?.events.map(({ metadata }) => metadata.process);
}

test('lists an event that the bus has received, with the details of its class', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  store.received(new SessionStateChangedEvent('claude', 'b8c14d7e', 'running', 'idle'));

  // When
  const list = store.list(100);

  // Then
  const event = { id: 1, type: 'SessionStateChangedEvent', metadata: { process: 'claude', sessionId: 'b8c14d7e', state: 'running', previousState: 'idle' }, receivedAt: NOW, onBus: true };
  assert.deepEqual(list, { events: [event], count: 1, onBus: 1, revision: list?.revision });
});

test('lists an event that was removed from the bus, with when that was', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  const event = new ProcessEventLostEvent('claude');
  store.received(event);
  t.mock.timers.setTime(NOW + 1500);
  store.removed(event);

  // When
  const list = store.list(100);

  // Then
  const removed = { id: 1, type: 'ProcessEventLostEvent', metadata: { process: 'claude' }, receivedAt: NOW, onBus: false, removedAt: NOW + 1500 };
  assert.deepEqual(list, { events: [removed], count: 1, onBus: 0, revision: list?.revision });
});

test('has a string of 1,000 characters whole, and only the start of a longer one', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  receive(t, store, 'a'.repeat(1_000), 0);
  receive(t, store, 'b'.repeat(1_234_567), 1000);

  // When
  const processes = processesIn(store);

  // Then
  assert.deepEqual(processes, [`${'b'.repeat(1_000)}… (the first 1,000 of 1,234,567 characters)`, 'a'.repeat(1_000)]);
});

test('has how long an image in a message is, rather than its bytes', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  const messageWith = (data: string) => ({ content: [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data } }, { type: 'text', text: 'Water these' }] });
  store.received(new MessageReceivedEvent('claude', 1, JSON.stringify(messageWith('iVBORw0K'.repeat(1_000)))));

  // When
  const metadata = store.list(100)?.events.map((event) => event.metadata);

  // Then
  assert.deepEqual(metadata, [{ process: 'claude', input: 1, data: messageWith('(8,000 characters)') }]);
});

test('lists the events still on the bus first, then the rest, each the newest first', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  receive(t, store, 'on the bus since long ago', 0, true);
  receive(t, store, 'removed', 1000);
  receive(t, store, 'on the bus', 2000, true);
  receive(t, store, 'removed last', 3000);

  // When
  const processes = processesIn(store);

  // Then
  assert.deepEqual(processes, ['on the bus', 'on the bus since long ago', 'removed last', 'removed']);
});

test('lists events of the same millisecond in the order they came, the last first', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  for (const process of ['first', 'second', 'third']) receive(t, store, process, 0);

  // When
  const processes = processesIn(store);

  // Then
  assert.deepEqual(processes, ['third', 'second', 'first']);
});

test('lists no more events than it was asked for, and counts them all', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  for (const ms of [0, 1000, 2000]) receive(t, store, `after ${ms} ms`, ms);

  // When
  const list = store.list(2);

  // Then
  assert.deepEqual([list?.events.map(({ metadata }) => metadata.process), list?.count], [['after 2000 ms', 'after 1000 ms'], 3]);
});

test('gives no list when it would be the one already seen', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  receive(t, store, 'claude', 0);
  const seen = store.list(100)?.revision;

  // When
  const list = store.list(100, seen);

  // Then
  assert.equal(list, undefined);
});

test('gives a new list once another event has come, one has been removed, or more are asked for', (t) => {
  // Given
  mockTime(t);
  const store = dataFolder(t).open();
  const event = receive(t, store, 'claude', 0, true);
  const seen = store.list(100)?.revision;

  // When
  receive(t, store, 'another', 1000, true);
  const withAnother = store.list(100, seen)?.revision;
  store.removed(event);
  const withOneRemoved = store.list(100, withAnother)?.revision;
  const withMore = store.list(200, withOneRemoved)?.revision;

  // Then
  assert.equal([withAnother, withOneRemoved, withMore].includes(undefined), false);
});

test('stores events in the folder that it asks for as it first needs one', (t) => {
  // Given
  mockTime(t);
  const { folder, open } = dataFolder(t);
  // Not known yet as the store is made, as the app's data folder isn't.
  let known = '';
  const store = open(undefined, () => known);
  known = folder;

  // When
  receive(t, store, 'claude', 0);

  // Then
  assert.deepEqual(processesIn(open()), ['claude']);
});

test('has the events from before its server restarted', (t) => {
  // Given
  mockTime(t);
  const { open } = dataFolder(t);
  const before = open();
  receive(t, before, 'claude', 0);
  before.close();

  // When
  const processes = processesIn(open());

  // Then
  assert.deepEqual(processes, ['claude']);
});

test('has the events that are on the bus removed from it as its server stops', (t) => {
  // Given
  mockTime(t);
  const { open } = dataFolder(t);
  const store = open();
  receive(t, store, 'claude', 0, true);
  t.mock.timers.setTime(NOW + 5000);

  // When
  store.close();

  // Then
  const events = open().list(100)?.events.map(({ onBus, removedAt }) => ({ onBus, removedAt }));
  assert.deepEqual(events, [{ onBus: false, removedAt: NOW + 5000 }]);
});

test("doesn't say when an event was removed that was on the bus as its server was killed", (t) => {
  // Given
  mockTime(t);
  const { open } = dataFolder(t);
  // Never closed, as a server that's killed doesn't close its store.
  receive(t, open(), 'claude', 0, true);

  // When
  const list = open().list(100);

  // Then
  const event = { id: 1, type: 'ProcessEventLostEvent', metadata: { process: 'claude' }, receivedAt: NOW, onBus: false };
  assert.deepEqual(list?.events, [event]);
});

test('takes in the events of two servers that share a data folder', (t) => {
  // Given
  mockTime(t);
  const { open } = dataFolder(t);
  const [first, second] = [open(), open()];

  // When
  receive(t, first, 'of the first', 0);
  receive(t, second, 'of the second', 1000);
  receive(t, first, 'of the first again', 2000);

  // Then
  assert.deepEqual(processesIn(second), ['of the first again', 'of the second', 'of the first']);
});

test("logs why it couldn't store an event", (t) => {
  // Given
  const { folder, open } = dataFolder(t);
  // A file where the folder was, so there can be no database in it.
  fs.rmdirSync(folder);
  fs.writeFileSync(folder, '');
  const logged: string[] = [];
  const store = open((message) => logged.push(message));

  // When
  store.received(new ProcessEventLostEvent('claude'));

  // Then
  assert.match(logged.join('\n'), /^couldn't store ProcessEventLostEvent: EEXIST/);
});

test('stores the next event once it can again', (t) => {
  // Given
  mockTime(t);
  const { folder, open } = dataFolder(t);
  fs.rmdirSync(folder);
  fs.writeFileSync(folder, '');
  const store = open();
  receive(t, store, 'lost', 0);

  // When
  fs.rmSync(folder);
  receive(t, store, 'stored', 1000);

  // Then
  assert.deepEqual(processesIn(store), ['stored']);
});
