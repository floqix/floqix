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
// whoever subscribes later doesn't get it. The others stay until a subscriber has consumed them
// (see UnconsumedEvents).
//
// It's all on the program's own event loop, so a subscriber that has a lot to work out, rather
// than something to wait for, does that in a process or thread of its own (see "The event bus"
// in CLAUDE.md, beside src/).
import type { BusEvent } from '../bus-events/busEvent.ts';
import { SubscriberQueue } from './subscriberQueue.ts';
import { UnconsumedEvents } from './unconsumedEvents.ts';

// A class of events to subscribe to: one kind, one that several kinds extend, or BusEvent, for
// them all.
export type EventClass<E extends BusEvent> = abstract new (...args: never[]) => E;

export class EventBus {
  // For each subscriber, what puts an event in its queue when it's one it subscribed to.
  private readonly subscriptions = new Set<(event: BusEvent) => void>();
  private readonly unconsumed = new UnconsumedEvents((event) => this.offer(event));
  private readonly log: (message: string) => void;

  // A bus that tells log of each event that a subscriber fails to handle.
  constructor(log: (message: string) => void = () => {}) {
    this.log = log;
  }

  publish(event: BusEvent) {
    if (event.retention === 'until-consumed') this.unconsumed.add(event);
    this.offer(event);
  }

  // Has handle called with each event of the class eventClass, or of one that extends it: first
  // those that still stay until they're consumed, then those published from now on. They come one
  // at a time: when handle returns a promise, the next waits for it to settle. Gives the function
  // that unsubscribes, after which handle isn't called again.
  subscribe<E extends BusEvent>(eventClass: EventClass<E>, handle: (event: E) => void | Promise<void>) {
    const queue = new SubscriberQueue(handle, this.unconsumed, this.log);
    const offer = (event: BusEvent) => {
      if (event instanceof eventClass) queue.add(event);
    };
    this.subscriptions.add(offer);
    for (const event of this.unconsumed.list()) offer(event);
    return () => {
      this.subscriptions.delete(offer);
      queue.end();
    };
  }

  // Puts event in the queue of each subscriber to its class.
  private offer(event: BusEvent) {
    for (const offer of this.subscriptions) offer(event);
  }
}
