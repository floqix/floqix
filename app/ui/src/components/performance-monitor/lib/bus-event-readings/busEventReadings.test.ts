// Tests for the events of the Performance page's Events tab, and when it reads them
// (busEventReadings.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { BusEventsReading, BusEventsRequest, BusEventsUpdate, PerformanceMonitorBridge } from '../../../../lib/bridge.ts';
import { BusEventReadings } from './busEventReadings.ts';

// When the tests have the tab open.
const NOW = 1_000_000;

// How long a Refresh is shown to be under way at the least, and how long it then says what came of
// it, in ms.
const REFRESHING_MS = 600;
const REFRESHED_MS = 5_000;

// What the main process answers when the events are count in all, whose IDs are from 1, the oldest,
// up: the newest, up to limit of them.
function reading(count: number, limit: number): BusEventsReading {
  const events = Array.from({ length: Math.min(count, limit) }, (_, index) => {
    const id = count - index;
    return { id: `0-${id}`, type: 'SessionStateChangedEvent', metadata: {}, receivedAt: id, onBus: false, removedAt: id };
  });
  return { events, count, onBus: 0, revision: `${count} ${limit}` };
}

// The events of a tab whose main process answers with readEvents, on a clock that the test moves on.
function readingsOf(t: TestContext, readEvents: PerformanceMonitorBridge['readBusEvents']) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: NOW });
  return new BusEventReadings(readEvents);
}

// Opens the tab, until the test ends or the function this gives is called, and resolves with that
// function once the events have been read.
async function open(t: TestContext, readings: BusEventReadings) {
  const close = readings.open();
  t.after(close);
  await answered();
  return close;
}

// What a main process answers that couldn't read the events.
function fails() {
  return Promise.reject(new Error('it stopped'));
}

// Presses Refresh, and resolves once it's done.
async function refresh(t: TestContext, readings: BusEventReadings) {
  readings.refresh();
  t.mock.timers.tick(REFRESHING_MS);
  await answered();
}

// Resolves once what was asked for has been answered and taken in.
function answered() {
  return new Promise(setImmediate);
}

test('reads the events once as the tab opens, however long it stays open', async (t) => {
  // Given
  const asked: BusEventsRequest[] = [];
  const readings = readingsOf(t, async (request) => {
    asked.push(request);
    return { reading: reading(5, request.limit) };
  });

  // When
  await open(t, readings);
  t.mock.timers.tick(24 * 60 * 60 * 1000);
  await answered();

  // Then
  assert.deepEqual(asked, [{ limit: 200, seen: undefined, reconnects: false }]);
});

test('reads them again as you press Refresh, once the app has tried again to reach the hosts that are offline', async (t) => {
  // Given
  const asked: BusEventsRequest[] = [];
  const readings = readingsOf(t, async (request) => {
    asked.push(request);
    return { reading: reading(5, request.limit) };
  });
  await open(t, readings);

  // When
  await refresh(t, readings);

  // Then
  assert.deepEqual(asked.slice(1), [{ limit: 200, seen: '5 200', reconnects: true }]);
});

test('reads them again as the tab opens again', async (t) => {
  // Given
  const asked: BusEventsRequest[] = [];
  const readings = readingsOf(t, async (request) => {
    asked.push(request);
    return { reading: reading(5, request.limit) };
  });
  const close = await open(t, readings);
  close();

  // When
  await open(t, readings);

  // Then
  assert.deepEqual(asked.slice(1), [{ limit: 200, seen: '5 200', reconnects: false }]);
});

test('is refreshing as the tab opens, only until the events have been read', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(5, limit) }));

  // When
  t.after(readings.open());
  const atFirst = readings.isRefreshing();
  await answered();

  // Then
  assert.deepEqual([atFirst, readings.isRefreshing()], [true, false]);
});

test('is refreshing for 600 ms after you press Refresh, though the answer came at once', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(5, limit) }));
  await open(t, readings);

  // When
  readings.refresh();
  t.mock.timers.tick(REFRESHING_MS - 1);
  await answered();
  const before = readings.isRefreshing();
  t.mock.timers.tick(1);
  await answered();

  // Then
  assert.deepEqual([before, readings.isRefreshing()], [true, false]);
});

test('is refreshing for as long as the answer takes', async (t) => {
  // Given
  const slow = Promise.withResolvers<BusEventsUpdate>();
  const answers = [Promise.resolve({ reading: reading(5, 200) }), slow.promise];
  const readings = readingsOf(t, () => answers.shift() ?? Promise.resolve({}));
  await open(t, readings);

  // When
  await refresh(t, readings);
  const before = readings.isRefreshing();
  slow.resolve({});
  await answered();

  // Then
  assert.deepEqual([before, readings.isRefreshing()], [true, false]);
});

test('passes over a press of Refresh while it refreshes', async (t) => {
  // Given
  const asked: BusEventsRequest[] = [];
  const readings = readingsOf(t, async (request) => {
    asked.push(request);
    return { reading: reading(5, request.limit) };
  });
  await open(t, readings);
  readings.refresh();

  // When
  readings.refresh();

  // Then
  assert.equal(asked.length, 2);
});

test('says how many events are new after a Refresh', async (t) => {
  // Given
  let count = 5;
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(count, limit) }));
  await open(t, readings);

  // When
  count = 8;
  await refresh(t, readings);

  // Then
  assert.equal(readings.refreshed(), '3 new events');
});

test('says that none are new after a Refresh that found nothing changed', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit, seen }) => (seen === undefined ? { reading: reading(5, limit) } : {}));
  await open(t, readings);

  // When
  await refresh(t, readings);

  // Then
  assert.equal(readings.refreshed(), 'No new events');
});

test("says that it couldn't refresh when the events couldn't be read, and lists those it had", async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit, seen }) => (seen === undefined ? { reading: reading(5, limit) } : fails()));
  await open(t, readings);

  // When
  await refresh(t, readings);

  // Then
  assert.deepEqual([readings.refreshed(), readings.listed().length], ["Couldn't refresh", 5]);
});

test('says nothing of how many are new as the tab opens', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(5, limit) }));

  // When
  await open(t, readings);

  // Then
  assert.equal(readings.refreshed(), undefined);
});

test('says nothing of how many are new after the first Refresh that could read them', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit, reconnects }) => (reconnects ? { reading: reading(5, limit) } : fails()));
  await open(t, readings);

  // When
  await refresh(t, readings);

  // Then
  assert.deepEqual([readings.refreshed(), readings.count()], [undefined, 5]);
});

test('says what came of a Refresh for 5 seconds', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(5, limit) }));
  await open(t, readings);
  await refresh(t, readings);

  // When
  t.mock.timers.tick(REFRESHED_MS - 1);
  const before = readings.refreshed();
  t.mock.timers.tick(1);

  // Then
  assert.deepEqual([before, readings.refreshed()], ['No new events', undefined]);
});

test('says when it last read the events, though nothing in them had changed', async (t) => {
  // Given
  const readings = readingsOf(t, async ({ limit, seen }) => (seen === undefined ? { reading: reading(5, limit) } : {}));
  await open(t, readings);
  const first = readings.readAt();

  // When
  t.mock.timers.tick(60_000);
  await refresh(t, readings);

  // Then
  assert.deepEqual([first, readings.readAt()], [NOW, NOW + 60_000 + REFRESHING_MS]);
});

test('has the events that a Refresh brought come in as it ends, but not those of the opening', async (t) => {
  // Given
  let count = 5;
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(count, limit) }));
  await open(t, readings);

  // When
  count = 6;
  await refresh(t, readings);

  // Then
  assert.deepEqual([readings.arrivedAt('0-5'), readings.arrivedAt('0-6')], [undefined, NOW + REFRESHING_MS]);
});

test('passes over an answer that comes once the tab has closed', async (t) => {
  // Given
  const answer = Promise.withResolvers<BusEventsUpdate>();
  const readings = readingsOf(t, () => answer.promise);
  const close = await open(t, readings);

  // When
  close();
  answer.resolve({ reading: reading(5, 200) });
  await answered();

  // Then
  assert.deepEqual([readings.count(), readings.isRefreshing()], [undefined, false]);
});

test('lists 100 more, and reads those that it will list next', async (t) => {
  // Given
  const limits: number[] = [];
  const readings = readingsOf(t, async ({ limit }) => {
    limits.push(limit);
    return { reading: reading(450, limit) };
  });
  await open(t, readings);

  // When
  readings.showOlder();
  await answered();

  // Then
  assert.deepEqual([limits, readings.listed().length, readings.older()], [[200, 300], 200, 250]);
});

test('reads on until it can list 100 more, however many have come in since', async (t) => {
  // Given
  let count = 450;
  const limits: number[] = [];
  const readings = readingsOf(t, async ({ limit }) => {
    limits.push(limit);
    return { reading: reading(count, limit) };
  });
  await open(t, readings);
  count = 850;
  readings.showOlder();
  await answered();

  // When
  readings.showOlder();
  await answered();

  // Then
  assert.deepEqual([limits, readings.listed().at(0)?.id, readings.listed().at(-1)?.id], [[200, 300, 400, 800], '0-450', '0-151']);
});

test('counts the events that came in as older ones were read only with the next Refresh', async (t) => {
  // Given
  let count = 450;
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(count, limit) }));
  await open(t, readings);
  count = 453;
  readings.showOlder();
  await answered();
  const before = readings.count();

  // When
  await refresh(t, readings);

  // Then
  assert.deepEqual([before, readings.count(), readings.refreshed()], [450, 453, '3 new events']);
});

test('lists as many older ones as you asked for while it refreshed', async (t) => {
  // Given
  let count = 1000;
  const readings = readingsOf(t, async ({ limit }) => ({ reading: reading(count, limit) }));
  await open(t, readings);
  count = 1003;
  readings.refresh();
  readings.showOlder();
  await answered();
  readings.showOlder();
  await answered();

  // When
  t.mock.timers.tick(REFRESHING_MS);
  await answered();

  // Then
  const listed = readings.listed().map(({ id }) => id);
  assert.deepEqual([listed.length, listed.at(0), listed.at(-1)], [300, '0-1003', '0-704']);
});

test("says why the events couldn't be read", async (t) => {
  // Given
  const readings = readingsOf(t, fails);

  // When
  await open(t, readings);

  // Then
  assert.equal(readings.problem(), "Couldn't read the events: it stopped.");
});

test('still says why some may be missing once older ones have been read', async (t) => {
  // Given
  const problem = "Couldn't reach build-box.";
  const answers = [Promise.resolve({ reading: { ...reading(450, 200), problem } }), Promise.resolve({ reading: reading(450, 300) })];
  const readings = readingsOf(t, () => answers.shift() ?? Promise.resolve({}));
  await open(t, readings);

  // When
  readings.showOlder();
  await answered();

  // Then
  assert.equal(readings.problem(), problem);
});

test("says of no problem once the events that couldn't be read could be, though nothing in them has changed", async (t) => {
  // Given
  const answers = [async () => ({ reading: reading(5, 200) }), fails];
  const readings = readingsOf(t, async () => (answers.shift() ?? (async () => ({})))());
  await open(t, readings);
  await refresh(t, readings);

  // When
  await refresh(t, readings);

  // Then
  assert.deepEqual([readings.problem(), readings.listed().length], [undefined, 5]);
});
