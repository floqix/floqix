// Tests for the events that the Performance page's Events tab lists (busEventReadings.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { BusEventsReading, BusEventsUpdate } from '../../../lib/bridge.ts';
import { ChangeNotifier } from '../../../lib/changeNotifier.ts';
import { BusEventReadings } from './busEventReadings.ts';

// What the main process answers when the events are count in all, whose IDs are from 1, the oldest,
// up: the newest, up to limit of them.
function reading(count: number, limit: number): BusEventsReading {
  const events = Array.from({ length: Math.min(count, limit) }, (_, index) => {
    const id = count - index;
    return { id: `0-${id}`, type: 'SessionStateChangedEvent', metadata: {}, receivedAt: id, onBus: false, removedAt: id };
  });
  return { events, count, onBus: 0, revision: `${count} ${limit}` };
}

// Has readings read the events, as while the tab is open, until the test ends or the function this
// gives is called, and resolves with that function once they have been read for the first time.
async function open(t: TestContext, readings: BusEventReadings) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const close = readings.readEveryInterval();
  t.after(close);
  await answered();
  return close;
}

// Resolves once what was asked for has been answered and taken in.
function answered() {
  return new Promise(setImmediate);
}

// Has the time come to read the events again, and resolves once they have been.
async function readAgain(t: TestContext) {
  t.mock.timers.tick(1000);
  await answered();
}

test('lists the newest 100 events at first', async (t) => {
  // Given
  const readings = new BusEventReadings(async (limit) => ({ reading: reading(250, limit) }));

  // When
  await open(t, readings);

  // Then
  const listed = readings.listed().map(({ id }) => id);
  assert.deepEqual([listed.length, listed[0], listed.at(-1), readings.older()], [100, '0-250', '0-151', 150]);
});

test('lists 100 more as soon as you ask for them', async (t) => {
  // Given
  const readings = new BusEventReadings(async (limit) => ({ reading: reading(250, limit) }));
  await open(t, readings);

  // When
  readings.showOlder();

  // Then
  assert.deepEqual([readings.listed().at(-1)?.id, readings.older()], ['0-51', 50]);
});

test('still lists the oldest event that it did once new ones have come', async (t) => {
  // Given
  let count = 250;
  const readings = new BusEventReadings(async (limit) => ({ reading: reading(count, limit) }));
  await open(t, readings);

  // When
  count = 253;
  await readAgain(t);

  // Then
  assert.deepEqual([readings.listed()[0].id, readings.listed().at(-1)?.id], ['0-253', '0-151']);
});

test('lists the newest 100 events once hosts that answered later have more than were there', async (t) => {
  // Given
  let count = 5;
  const readings = new BusEventReadings(async (limit) => ({ reading: reading(count, limit) }));
  await open(t, readings);

  // When
  count = 250;
  await readAgain(t);

  // Then
  assert.equal(readings.listed().length, 100);
});

test('asks for 100 events more than it lists, and says which reading it has', async (t) => {
  // Given
  const asked: [number, string | undefined][] = [];
  const readings = new BusEventReadings(async (limit, seen) => {
    asked.push([limit, seen]);
    return { reading: reading(250, limit) };
  });
  await open(t, readings);
  readings.showOlder();

  // When
  await readAgain(t);

  // Then
  assert.deepEqual(asked, [
    [200, undefined],
    [300, '250 200'],
  ]);
});

test('has the page drawn again only for a reading that differs from the last', async (t) => {
  // Given
  let count = 5;
  const readings = new BusEventReadings(async (limit, seen) => (seen === reading(count, limit).revision ? {} : { reading: reading(count, limit) }));
  await open(t, readings);
  const drawn: number[] = [];
  t.mock.method(ChangeNotifier.prototype, 'notify', () => drawn.push(readings.listed().length));

  // When
  await readAgain(t);
  count = 6;
  await readAgain(t);

  // Then
  assert.deepEqual(drawn, [6]);
});

test('passes over an answer that comes once the tab has closed', async (t) => {
  // Given
  const answer = Promise.withResolvers<BusEventsUpdate>();
  const readings = new BusEventReadings(() => answer.promise);
  const close = await open(t, readings);

  // When
  close();
  answer.resolve({ reading: reading(5, 200) });
  await answered();

  // Then
  assert.equal(readings.count(), undefined);
});

test("says why the events couldn't be read", async (t) => {
  // Given
  const readings = new BusEventReadings(() => Promise.reject(new Error('it stopped')));

  // When
  await open(t, readings);

  // Then
  assert.equal(readings.problem(), "Couldn't read the events: it stopped");
});

test("has no problem once the events that couldn't be read could be, though nothing in them has changed", async (t) => {
  // Given
  const answers = [() => ({ reading: reading(5, 200) }), () => Promise.reject(new Error('it stopped')), () => ({})];
  const readings = new BusEventReadings(async () => (answers.shift() ?? (() => ({})))());
  await open(t, readings);
  await readAgain(t);

  // When
  await readAgain(t);

  // Then
  assert.deepEqual([readings.problem(), readings.listed().length], [undefined, 5]);
});
