// The events that stay on the event bus until a subscriber has consumed them (see
// BusEvent.retention). Each is in the queue of every subscriber to its class, and the first to get
// to it takes it, so it never waits for one that's busy while another is free. The others pass it
// over meanwhile. Once it's handled, it's consumed, and gone from the bus.
//
// A subscriber that fails to handle an event hasn't consumed it, so the event is offered to all of
// them again, and stays for whoever subscribes later. The one that failed passes it over from then
// on, as it could fail on it forever.
import type { BusEvent } from '../bus-events/busEvent.ts';

export class UnconsumedEvents {
  // Those that no subscriber is handling, in the order they came, each with the handlers that
  // have failed to handle it.
  private readonly events = new Map<BusEvent, Set<object>>();
  private readonly offer: (event: BusEvent) => void;
  private readonly onConsumed: (event: BusEvent) => void;

  // None yet. offer puts an event in the queue of each subscriber to its class, and onConsumed is
  // told of each event that a subscriber has consumed.
  constructor(offer: (event: BusEvent) => void, onConsumed: (event: BusEvent) => void) {
    this.offer = offer;
    this.onConsumed = onConsumed;
  }

  add(event: BusEvent) {
    this.events.set(event, new Set());
  }

  // Those that no subscriber is handling, for one that has just subscribed.
  list() {
    return [...this.events.keys()];
  }

  // Has handle, a subscriber's, consume event, and fails when handle does. It does nothing when
  // another subscriber is handling event or has consumed it, or when handle has failed on it.
  async consume<E extends BusEvent>(event: E, handle: (event: E) => void | Promise<void>) {
    const failed = this.events.get(event);
    if (!failed || failed.has(handle)) return;
    this.events.delete(event);
    try {
      await handle(event);
    } catch (error) {
      this.events.set(event, failed.add(handle));
      this.offer(event);
      throw error;
    }
    this.onConsumed(event);
  }
}
