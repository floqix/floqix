// Tests for which events the Performance page's Events tab lists (listedEvents.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BusEventsReading } from '../../../../lib/bridge.ts';
import { ListedEvents } from './listedEvents.ts';

// What the main process answers when the events are count in all, whose IDs are from 1, the oldest,
// up, and one of them, whose ID is onBus, is still on the bus: that one, then the newest of the
// rest, up to limit in all.
function reading(count: number, limit: number, onBus?: number): BusEventsReading {
  const newest = Array.from({ length: count }, (_, index) => count - index);
  const ids = [...newest.filter((id) => id === onBus), ...newest.filter((id) => id !== onBus)];
  const events = ids.slice(0, limit).map((id) => ({
    id: `0-${id}`,
    type: 'SessionStateChangedEvent',
    metadata: {},
    receivedAt: id,
    onBus: id === onBus,
    ...(id === onBus ? {} : { removedAt: id }),
  }));
  return { events, count, onBus: onBus === undefined ? 0 : 1, revision: `${count} ${limit} ${onBus}` };
}

// What the tab lists once count events have been read, of which there may be one on the bus (onBus).
function listing(count: number, onBus?: number) {
  const events = new ListedEvents();
  events.refresh(reading(count, events.limit(), onBus), events.limit());
  return events;
}

// Refreshes events, when there are count in all, those that are new having come in at arrivedAt.
function refresh(events: ListedEvents, count: number, arrivedAt?: number) {
  const limit = events.limit();
  events.refresh(reading(count, limit), limit, arrivedAt);
}

// Lists 100 more of events, when there are count in all, and has the page read those it doesn't
// have.
function showOlder(events: ListedEvents, count: number) {
  events.showOlder();
  const limit = events.limit();
  events.addOlder(reading(count, limit), limit);
}

// How many events are listed, the first and the last of them, and how many older ones there are.
function summary(events: ListedEvents) {
  const listed = events.listed();
  return [listed.length, listed[0]?.id, listed.at(-1)?.id, events.older()];
}

test('lists the newest 100 events at first', () => {
  // Given
  const events = new ListedEvents();

  // When
  events.refresh(reading(250, 200), 200);

  // Then
  assert.deepEqual(summary(events), [100, '0-250', '0-151', 150]);
});

test('asks for 100 more than it lists', () => {
  // Given
  const events = listing(250);

  // When
  const before = events.limit();
  events.showOlder();

  // Then
  assert.deepEqual([before, events.limit()], [200, 300]);
});

test('lists 100 more at once, out of those that the page has', () => {
  // Given
  const events = listing(450);

  // When
  events.showOlder();

  // Then
  assert.deepEqual(summary(events), [200, '0-450', '0-251', 250]);
});

test('lists older ones than the page had, once they have been read', () => {
  // Given
  const events = listing(450);
  showOlder(events, 450);

  // When
  showOlder(events, 450);

  // Then
  assert.deepEqual(summary(events), [300, '0-450', '0-151', 150]);
});

test('leaves those that came in meanwhile out of a reading for older ones', () => {
  // Given
  const events = listing(450);

  // When
  showOlder(events, 453);

  // Then
  assert.deepEqual(summary(events), [200, '0-450', '0-251', 250]);
});

test('lists too few while more came in meanwhile than it asked for', () => {
  // Given
  const events = listing(450);
  events.showOlder();
  events.showOlder();
  events.addOlder(reading(850, 400), 400);
  const before = [events.isShort(), events.listed().length];

  // When
  events.addOlder(reading(850, 800), 800);

  // Then
  assert.deepEqual([before, events.isShort(), summary(events)], [[true, 200], false, [300, '0-450', '0-151', 150]]);
});

test('still lists the oldest one that it did, once new ones have come in', () => {
  // Given
  const events = listing(250);

  // When
  refresh(events, 253);

  // Then
  assert.deepEqual(summary(events), [103, '0-253', '0-151', 150]);
});

test('lists the newest 100 once a host that answered later has brought more than were there', () => {
  // Given
  const events = listing(5);

  // When
  refresh(events, 250);

  // Then
  assert.deepEqual(summary(events), [100, '0-250', '0-151', 150]);
});

test('has no older ones when fewer came than it asked for, however many are counted', () => {
  // Given
  const events = new ListedEvents();

  // When
  events.refresh({ ...reading(150, 200), count: 700 }, 200);

  // Then
  assert.deepEqual([events.older(), events.hasUnread()], [50, false]);
});

test('says when those that a refresh brought came in, but not those that it had', () => {
  // Given
  const events = listing(5);

  // When
  refresh(events, 6, 1_000);

  // Then
  assert.deepEqual([events.arrivedAt('0-5'), events.arrivedAt('0-6')], [undefined, 1_000]);
});

test('finds an event that so many have come in after that it no longer lists it', () => {
  // Given
  const events = listing(5);

  // When
  refresh(events, 500);

  // Then
  assert.deepEqual([events.listed().some(({ id }) => id === '0-5'), events.find('0-5')?.receivedAt], [false, 5]);
});

test('finds an event that has left the bus since, as removed, though the page no longer has it', () => {
  // Given
  const events = listing(5, 1);

  // When
  refresh(events, 500);

  // Then
  assert.equal(events.find('0-1')?.onBus, false);
});

test('finds no event without an ID', () => {
  // Given
  const events = listing(5);

  // When
  const found = events.find();

  // Then
  assert.equal(found, undefined);
});
