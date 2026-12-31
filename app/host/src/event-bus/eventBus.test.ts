import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test, type TestContext } from 'node:test';
import { setImmediate as nextIteration, setTimeout as delay } from 'node:timers/promises';
import { BusEvent } from '../bus-events/busEvent.ts';
import { UntilAcknowledgedRetention } from '../bus-events/retention/untilAcknowledgedRetention.ts';
import { BusEventStore } from '../busEventStore.ts';
import { Testing } from '../testing.ts';
import { EventBus, type EventClass } from './eventBus.ts';

// The events these tests publish: one with a number of its own, to tell it from the others, two
// of classes that extend that one, the second of which stays on the bus until it's acknowledged,
// and one that has nothing to do with any of them.
class NumberedEvent extends BusEvent {
  readonly number: number;

  constructor(number: number) {
    super();
    this.number = number;
  }
}

class SpecialNumberedEvent extends NumberedEvent {}

class RetainedNumberedEvent extends NumberedEvent {
  override readonly retention = new UntilAcknowledgedRetention();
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

test('gives an event that stays until acknowledged to every subscriber to its class', async () => {
  // Given
  const bus = new EventBus();
  const first = received(bus, NumberedEvent);
  const second = received(bus, NumberedEvent);

  // When
  bus.publish(new RetainedNumberedEvent(1));
  await Testing.waitFor(() => first.length + second.length === 2);

  // Then
  assert.deepEqual([first, second].map((events) => events.map(({ number }) => number)), [[1], [1]]);
});

test('keeps the events that stay until acknowledged for one that subscribes later, though another has had them', async () => {
  // Given
  const bus = new EventBus();
  const before = received(bus, NumberedEvent);
  for (const number of [1, 2, 3]) bus.publish(new RetainedNumberedEvent(number));
  await Testing.waitFor(() => before.length === 3);

  // When
  const events = received(bus, NumberedEvent);
  await Testing.waitFor(() => events.length === 3);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [1, 2, 3]);
});

test("doesn't give an event that has been acknowledged to one that subscribes later", async () => {
  // Given
  const bus = new EventBus();
  const event = new RetainedNumberedEvent(1);
  bus.publish(event);
  bus.acknowledge(event);

  // When
  const events = received(bus, NumberedEvent);
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [2]);
});

test("passes over an event for a subscriber that hasn't had its turn at it once it's acknowledged", async () => {
  // Given
  const bus = new EventBus();
  const events = received(bus, NumberedEvent);
  const event = new RetainedNumberedEvent(1);
  bus.publish(event);

  // When
  bus.acknowledge(event);
  bus.publish(new NumberedEvent(2));
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [2]);
});

test("doesn't give a subscriber an event again that it failed to handle, though it's still on the bus", async () => {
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

test('keeps an event that a subscriber failed to handle for one that subscribes later', async () => {
  // Given
  const logged: string[] = [];
  const bus = new EventBus((message) => logged.push(message));
  bus.subscribe(RetainedNumberedEvent, () => Promise.reject(new Error('nothing answered')));
  bus.publish(new RetainedNumberedEvent(1));
  await Testing.waitFor(() => logged.length > 0);

  // When
  const events = received(bus, RetainedNumberedEvent);
  await Testing.waitFor(() => events.length > 0);

  // Then
  assert.deepEqual(events.map(({ number }) => number), [1]);
});

test('keeps an event for others when a subscriber unsubscribes before its turn at it', async () => {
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

test('reads the events of a class that stay until acknowledged, in the order they were published', () => {
  // Given
  const bus = new EventBus();
  bus.publish(new RetainedNumberedEvent(1));
  bus.publish(new NumberedEvent(2));
  bus.publish(new RetainedNumberedEvent(3));

  // When
  const read = [bus.read(NumberedEvent), bus.read(OtherEvent)];

  // Then
  assert.deepEqual(read.map((events) => events.map(({ constructor }) => constructor.name)), [['RetainedNumberedEvent', 'RetainedNumberedEvent'], []]);
});

test('leaves an event on the bus when it is read, until it is acknowledged', () => {
  // Given
  const bus = new EventBus();
  for (const number of [1, 2, 3]) bus.publish(new RetainedNumberedEvent(number));
  const numbers = () => bus.read(RetainedNumberedEvent).map(({ number }) => number);
  const [, second] = bus.read(RetainedNumberedEvent);
  const onceRead = numbers();

  // When
  bus.acknowledge(second);

  // Then
  assert.deepEqual([onceRead, numbers()], [[1, 2, 3], [1, 3]]);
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

test('has an event that stays until acknowledged on the bus in its store until it is acknowledged', async (t) => {
  // Given
  const { bus, onBus } = storedBus(t);
  const events = received(bus, NumberedEvent);
  const event = new RetainedNumberedEvent(1);
  bus.publish(event);
  await Testing.waitFor(() => events.length > 0);
  await nextIteration();
  const onceHandled = onBus();

  // When
  bus.acknowledge(event);

  // Then
  assert.deepEqual([onceHandled, onBus()], [[true], [false]]);
});
