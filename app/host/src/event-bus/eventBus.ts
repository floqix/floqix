// An event bus: where one part of a program publishes what has happened, as an event (see
// BusEvent), and others subscribe to it. Neither knows of the other: a publisher only has the
// bus, and so does a subscriber. The host server has one, and the app's main process has one of
// its own (see AppEventBus in the app's src/lib/), so this needs nothing of the host server's.
//
// Publishing only puts the event in the queue of each subscriber to its class (see
// SubscriberQueue), so it never waits. Each subscriber gets its events in the order they were
// published, at its own pace, so one that's slow or that fails holds up neither the publisher
// nor the other subscribers.
//
// Each event says what removes it from the bus (see BusEvent.retention). Most only pass through:
// one is gone once the last of its subscribers has handled it, or at once when it has none, and
// whoever subscribes later doesn't get it. The others stay until they're acknowledged (see
// UnacknowledgedEvents), so whoever one is for can read it when the time comes (read), and
// only then have it removed (acknowledge). A store keeps a record of both (see BusEventStore).
//
// It's all on the program's own event loop, so a subscriber that has a lot to work out, rather
// than something to wait for, does that in a process or thread of its own (see "The event bus"
// in CLAUDE.md, beside src/).
import type { BusEvent } from '../bus-events/busEvent.ts';
import type { BusEventStore } from '../bus-event-store/busEventStore.ts';
import { SubscriberQueue } from './subscriberQueue.ts';
import { UnacknowledgedEvents } from './unacknowledgedEvents.ts';

// A class of events to subscribe to or read: one kind, one that several kinds extend, or BusEvent,
// for them all.
export type EventClass<E extends BusEvent> = abstract new (...args: never[]) => E;

export class EventBus {
  // For each subscriber, what puts an event in its queue when it's one it subscribed to, and
  // resolves once the subscriber is done with it, or at once with any other.
  private readonly subscriptions = new Set<(event: BusEvent) => Promise<void>>();
  private readonly unacknowledged = new UnacknowledgedEvents((event) => this.store?.removed(event));
  private readonly log: (message: string) => void;
  private readonly store?: BusEventStore;

  // A bus that tells log of each event that a subscriber fails to handle, and store, if it has
  // one, of each event it receives and removes.
  constructor(log: (message: string) => void = () => {}, store?: BusEventStore) {
    this.log = log;
    this.store = store;
  }

  publish(event: BusEvent) {
    this.store?.received(event);
    event.retention.keep(event, this.unacknowledged);
    event.retention.removeOnceHandled(this.offer(event), () => this.store?.removed(event));
  }

  // Has handle called with each event of the class eventClass, or of one that extends it: first
  // those that stay until they're acknowledged and still are, then those published from now on.
  // They come one at a time: when handle returns a promise, the next waits for it to settle. Gives
  // the function that unsubscribes, after which handle isn't called again.
  subscribe<E extends BusEvent>(eventClass: EventClass<E>, handle: (event: E) => void) {
    const queue = new SubscriberQueue(handle, this.unacknowledged, this.log);
    const offer = async (event: BusEvent) => {
      if (event instanceof eventClass) await queue.add(event);
    };
    this.subscriptions.add(offer);
    for (const event of this.unacknowledged.list()) void offer(event);
    return () => {
      this.subscriptions.delete(offer);
      queue.end();
    };
  }

  // The events of the class eventClass, or of one that extends it, that stay on the bus until
  // they're acknowledged and still are, in the order they were published. Reading them leaves them
  // there.
  read<E extends BusEvent>(eventClass: EventClass<E>) {
    return this.unacknowledged.list().filter((event): event is E => event instanceof eventClass);
  }

  // Removes event from the bus, when it's one that stays until it's acknowledged: whoever it's for
  // has read it, or it's for no one any more.
  acknowledge(event: BusEvent) {
    this.unacknowledged.acknowledge(event);
  }

  // Puts event in the queue of each subscriber to its class, and resolves once each is done with
  // it.
  private async offer(event: BusEvent) {
    await Promise.all([...this.subscriptions].map((offer) => offer(event)));
  }
}
