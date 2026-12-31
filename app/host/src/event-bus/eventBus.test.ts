import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test, type TestContext } from 'node:test';
import { setImmediate as nextIteration, setTimeout as delay } from 'node:timers/promises';
import { BusEvent } from '../bus-events/busEvent.ts';
import { UntilConsumedRetention } from '../bus-events/retention/untilConsumedRetention.ts';
import { BusEventStore } from '../bus-event-store/busEventStore.ts';
import { Testing } from '../testing.ts';
import { EventBus, type EventClass } from './eventBus.ts';

// The events these tests publish: one with a number of its own, to tell it from the others, two
// of classes that extend that one, the second of which stays on the bus until a subscriber has
// consumed it, and one that has nothing to do with any of them.
class NumberedEvent extends BusEvent {
  readonly number: number;

  constructor(number: number) {
    super();
    this.number = number;
  }
}

class SpecialNumberedEvent extends NumberedEvent {}

class RetainedNumberedEvent extends NumberedEvent {
  override readonly retention = new UntilConsumedRetention();
}

class OtherEvent extends BusEvent {}

// The events that a subscriber to eventClass gets on bus, in the order it gets them.
function received<E extends BusEvent>(bus: EventBus, eventClass: EventClass<E>) {
  const events: E[] = [];
  bus.subscribe(eventClass, (event) => {
    events.push(event);
  });
  return events;
}

// A bus with a store, which goes once the test ends, what the bus has logged, and whether each
// event is still on the bus, as the store has it, the newest first.
function storedBus(t: TestContext) {
  const folder = Testing.tempFolder();
  const store = new BusEventStore(() => folder);
  t.after(() => {
    store.close();
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 10 });
  });
  const logged: string[] = [];
  const onBus = () => store.list(100)?.events.map((event) => event.onBus);
  return { bus: new EventBus((message) => logged.push(message), store), logged, onBus };
}

test('gives an event to every subscriber to its class', async () => {
  // Given
  const bus = new EventBus();
  const first = received(bus, NumberedEvent);
  const second = received(bus, NumberedEvent);
  const event = new NumberedEvent(1);

  // When
  bus.publish(event);
  await Testing.waitFor(() => first.length + second.length === 2);

  // Then
  assert.deepEqual([first[0] === event, second[0] === event], [true, true]);
});

test('gives a subscriber to a class the events of those that extend it, and no others', async () => {
  // Given
  const bus = new EventBus();
  const special = received(bus, SpecialNumberedEvent);
  const numbered = received(bus, NumberedEvent);
  const others = received(bus, OtherEvent);
  const all = received(bus, BusEvent);

  // When
  bus.publish(new NumberedEvent(1));
  bus.publish(new SpecialNumberedEvent(2));
  bus.publish(new OtherEvent());
  // The one that gets the most is the last to have them all.
  await Testing.waitFor(() => all.length === 3);

  // Then
  const classes = [special, numbered, others, all].map((events) => events.map((event) => event.constructor.name));
  assert.deepEqual(classes, [['SpecialNumberedEvent'], ['NumberedEvent', 'SpecialNumberedEvent'], ['OtherEvent'], ['NumberedEvent', 'SpecialNumberedEvent', 'OtherEvent']]);
});

test('returns from publish before any subscriber has the event', () => {
  // Given
  const bus = new EventBus();
  const events = received(bus, NumberedEvent);

  // When
  bus.publish(new NumberedEvent(1));
  const handledByThen = events.length;

  // Then
  assert.equal(handledByThen, 0);
});

test('gives a subscriber one event at a time, in the order they were published', async () => {
  // Given
  const bus = new EventBus();
  const steps: string[] = [];
  bus.subscribe(NumberedEvent, async ({ number }) => {
    steps.push(`took ${number}`);
    // The first takes the longest, so the others would pass it if they could.
    await delay(number === 1 ? 30 : 0);
    steps.push(`handled ${number}`);
  });

  // When
  for (const number of [1, 2, 3]) bus.publish(new NumberedEvent(number));
  await Testing.waitFor(() => steps.includes('handled 3'));

  // Then
  assert.deepEqual(steps, ['took 1', 'handled 1', 'took 2', 'handled 2', 'took 3', 'handled 3']);
});

test("doesn't have the other subscribers wait for a slow one", async () => {
  // Given
  const bus = new EventBus();
  // Never done with its first event.
  bus.subscribe(NumberedEvent, () => new Promise(() => {}));
  const events = received(bus, NumberedEvent);

  // When
  for (const number of [1, 2]) bus.publish(new NumberedEvent(number));
  await Testing.waitFor(() => events.length === 2);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [1, 2]);
});

test('lets the event loop go on before each event', async () => {
  // Given
  const bus = new EventBus();
  let iteration = 0;
  const countIterations = () => {
    iteration++;
    counting = setImmediate(countIterations);
  };
  let counting = setImmediate(countIterations);
  const iterations: number[] = [];
  bus.subscribe(NumberedEvent, () => {
    iterations.push(iteration);
  });

  // When
  for (const number of [1, 2, 3]) bus.publish(new NumberedEvent(number));
  await Testing.waitFor(() => iterations.length === 3);
  clearImmediate(counting);

  // Then
  assert.equal(new Set(iterations).size, 3);
});

test('puts what a subscriber publishes after what was published before it, for every subscriber', async () => {
  // Given
  const bus = new EventBus();
  bus.subscribe(NumberedEvent, ({ number }) => {
    if (number === 1) bus.publish(new OtherEvent());
  });
  const events = received(bus, BusEvent);

  // When
  for (const number of [1, 2]) bus.publish(new NumberedEvent(number));
  await Testing.waitFor(() => events.length === 3);

  // Then
  assert.deepEqual(events.map((event) => event.constructor.name), ['NumberedEvent', 'NumberedEvent', 'OtherEvent']);
});

test('gives a subscriber the next event after one it failed to handle', async () => {
  // Given
  const bus = new EventBus();
  const handled: number[] = [];
  bus.subscribe(NumberedEvent, ({ number }) => {
    if (number === 1) throw new Error('thrown');
    if (number === 2) return Promise.reject(new Error('rejected'));
    handled.push(number);
  });

  // When
  for (const number of [1, 2, 3]) bus.publish(new NumberedEvent(number));
  await Testing.waitFor(() => handled.length > 0);

  // Then
  assert.deepEqual(handled, [3]);
});

test('logs which event a subscriber failed to handle, and why', async () => {
  // Given
  const logged: string[] = [];
  const bus = new EventBus((message) => logged.push(message));
  bus.subscribe(NumberedEvent, () => {
    throw new Error('nothing answered');
  });

  // When
  bus.publish(new NumberedEvent(1));
  await Testing.waitFor(() => logged.length > 0);

  // Then
  assert.match(logged.join('\n'), /^a subscriber failed to handle NumberedEvent: Error: nothing answered\n/);
});

test("doesn't give a subscriber what was published before it subscribed", async () => {
  // Given
  const bus = new EventBus();
  bus.publish(new NumberedEvent(1));
  const events = received(bus, NumberedEvent);

  // When
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [2]);
});

test('gives nothing more to one that has unsubscribed, even what it had still to handle', async () => {
  // Given
  const bus = new EventBus();
  const handled: number[] = [];
  const unsubscribe = bus.subscribe(NumberedEvent, ({ number }) => {
    handled.push(number);
    unsubscribe();
  });
  // Has had every event by the time the other would have.
  const events = received(bus, NumberedEvent);

  // When
  for (const number of [1, 2]) bus.publish(new NumberedEvent(number));
  await Testing.waitFor(() => events.length === 2);
  bus.publish(new NumberedEvent(3));
  await Testing.waitFor(() => events.length === 3);

  // Then
  assert.deepEqual(handled, [1]);
});

test('gives an event that stays until consumed to one subscriber alone', async () => {
  // Given
  const bus = new EventBus();
  const first = received(bus, NumberedEvent);
  const second = received(bus, NumberedEvent);

  // When
  bus.publish(new RetainedNumberedEvent(1));
  // Both get this one, once they've had their turn at the one before.
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => [first, second].every((events) => events.at(-1)?.number === 2));

  // Then
  assert.deepEqual([first, second].map((events) => events.map(({ number }) => number)), [[1, 2], [2]]);
});

test('keeps the events that stay until consumed for one that subscribes later, in the order they were published', async () => {
  // Given
  const bus = new EventBus();
  for (const number of [1, 2, 3]) bus.publish(new RetainedNumberedEvent(number));

  // When
  const events = received(bus, NumberedEvent);
  await Testing.waitFor(() => events.length === 3);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [1, 2, 3]);
});

test("doesn't keep an event once a subscriber has consumed it", async () => {
  // Given
  const bus = new EventBus();
  const before = received(bus, RetainedNumberedEvent);
  bus.publish(new RetainedNumberedEvent(1));
  await Testing.waitFor(() => before.length === 1);

  // When
  const after = received(bus, NumberedEvent);
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => after.length > 0);

  // Then
  assert.deepEqual(after.map(({ number }) => number), [2]);
});

test("has a subscriber that's free consume an event, rather than one that's still at another", async () => {
  // Given
  const bus = new EventBus();
  // Never done with its first event.
  bus.subscribe(NumberedEvent, () => new Promise(() => {}));
  const events = received(bus, RetainedNumberedEvent);
  bus.publish(new NumberedEvent(1));

  // When
  bus.publish(new RetainedNumberedEvent(2));
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [2]);
});

test('gives an event that a subscriber failed to consume to one that passed it over meanwhile', async () => {
  // Given
  const bus = new EventBus();
  const attempt = Promise.withResolvers<void>();
  bus.subscribe(RetainedNumberedEvent, () => attempt.promise);
  const events = received(bus, NumberedEvent);
  bus.publish(new RetainedNumberedEvent(1));
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => events.length > 0);

  // When
  attempt.reject(new Error('nothing answered'));
  await Testing.waitFor(() => events.length === 2);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [2, 1]);
});

test("doesn't give a subscriber an event again that it failed to consume", async () => {
  // Given
  const bus = new EventBus();
  const taken: number[] = [];
  bus.subscribe(NumberedEvent, ({ number }) => {
    taken.push(number);
    if (number === 1) throw new Error('nothing answered');
  });

  // When
  bus.publish(new RetainedNumberedEvent(1));
  await Testing.waitFor(() => taken.length > 0);
  // By its turn, the one before would have been given again.
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => taken.includes(2));

  // Then
  assert.deepEqual(taken, [1, 2]);
});

test('keeps an event that every subscriber failed to consume for one that subscribes later', async () => {
  // Given
  const logged: string[] = [];
  const bus = new EventBus((message) => logged.push(message));
  bus.subscribe(RetainedNumberedEvent, () => Promise.reject(new Error('nothing answered')));
  bus.subscribe(RetainedNumberedEvent, () => Promise.reject(new Error('nothing answered either')));
  bus.publish(new RetainedNumberedEvent(1));
  await Testing.waitFor(() => logged.length === 2);

  // When
  const events = received(bus, RetainedNumberedEvent);
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [1]);
});

test("keeps an event for others when a subscriber unsubscribes before it's its turn", async () => {
  // Given
  const bus = new EventBus();
  const unsubscribe = bus.subscribe(RetainedNumberedEvent, () => {});
  bus.publish(new RetainedNumberedEvent(1));

  // When
  unsubscribe();
  const events = received(bus, RetainedNumberedEvent);
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [1]);
});

test('has an event on the bus in its store until every subscriber has handled it', async (t) => {
  // Given
  const { bus, onBus } = storedBus(t);
  const slow = Promise.withResolvers<void>();
  bus.subscribe(NumberedEvent, () => slow.promise);
  const events = received(bus, NumberedEvent);
  bus.publish(new NumberedEvent(1));
  await Testing.waitFor(() => events.length > 0);
  const whileOneIsAtIt = onBus();

  // When
  slow.resolve();
  await nextIteration();

  // Then
  assert.deepEqual([whileOneIsAtIt, onBus()], [[true], [false]]);
});

test('has an event that no one subscribes to removed from the bus at once in its store', async (t) => {
  // Given
  const { bus, onBus } = storedBus(t);

  // When
  bus.publish(new NumberedEvent(1));
  await nextIteration();

  // Then
  assert.deepEqual(onBus(), [false]);
});

test('has an event that stays until consumed on the bus in its store until a subscriber has consumed it', async (t) => {
  // Given
  const { bus, logged, onBus } = storedBus(t);
  bus.subscribe(NumberedEvent, () => Promise.reject(new Error('nothing answered')));
  bus.publish(new RetainedNumberedEvent(1));
  await Testing.waitFor(() => logged.length > 0);
  const afterOneFailed = onBus();

  // When
  const events = received(bus, NumberedEvent);
  await Testing.waitFor(() => events.length > 0);
  await nextIteration();

  // Then
  assert.deepEqual([afterOneFailed, onBus()], [[true], [false]]);
});
