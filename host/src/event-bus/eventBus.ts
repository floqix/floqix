// The event bus: where one part of the host server publishes what has happened, as an event (see
// BusEvent), and others subscribe to it. Neither knows of the other: a publisher only has the
// bus, and so does a subscriber.
//
// Publishing only puts the event in the queue of each subscriber to its class (see
// SubscriberQueue), so it never waits. Each subscriber gets its events in the order they were
// published, at its own pace, so one that's slow or that fails holds up neither the publisher
// nor the other subscribers. The bus keeps no events: one is gone once the last of its
// subscribers has handled it, or at once when it has none, and whoever subscribes later doesn't
// get it.
//
// It's all on the server's own event loop, so a subscriber that has a lot to work out, rather
// than something to wait for, does that in a process or thread of its own (see "The event bus"
// in CLAUDE.md, beside src/).
import type { BusEvent } from '../bus-events/busEvent.ts';
import { SubscriberQueue } from './subscriberQueue.ts';

// A class of events to subscribe to: one kind, one that several kinds extend, or BusEvent, for
// them all.
export type EventClass<E extends BusEvent> = abstract new (...args: never[]) => E;

export class EventBus {
  // For each subscriber, what puts an event in its queue when it's one it subscribed to.
  private readonly subscriptions = new Set<(event: BusEvent) => void>();
  private readonly log: (message: string) => void;

  // A bus that tells log of each event that a subscriber fails to handle.
  constructor(log: (message: string) => void = () => {}) {
    this.log = log;
  }

  publish(event: BusEvent) {
    for (const offer of this.subscriptions) offer(event);
  }

  // Has handle called with each event of the class eventClass, or of one that extends it, that's
  // published from now on, one at a time: when handle returns a promise, the next waits for it to
  // settle. Gives the function that unsubscribes, after which handle isn't called again.
  subscribe<E extends BusEvent>(eventClass: EventClass<E>, handle: (event: E) => void | Promise<void>) {
    const queue = new SubscriberQueue(handle, this.log);
    const offer = (event: BusEvent) => {
      if (event instanceof eventClass) queue.add(event);
    };
    this.subscriptions.add(offer);
    return () => {
      this.subscriptions.delete(offer);
      queue.end();
    };
  }
}
