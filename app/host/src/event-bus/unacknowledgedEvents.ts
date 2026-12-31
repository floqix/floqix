// The events that stay on the event bus until they're acknowledged (see BusEvent.retention), in
// the order they were published. Every subscriber to the class of one gets it, and so does
// whoever subscribes while it's still there, and anyone with the bus can read it (see
// EventBus.read). None of that takes it off the bus: it goes once whoever it's for has
// acknowledged it, and a subscriber that hasn't had its turn at it by then passes it over.
import type { BusEvent } from '../bus-events/busEvent.ts';

export class UnacknowledgedEvents {
  private readonly events = new Set<BusEvent>();
  private readonly onAcknowledged: (event: BusEvent) => void;

  // None yet. onAcknowledged is told of each event once it's acknowledged.
  constructor(onAcknowledged: (event: BusEvent) => void) {
    this.onAcknowledged = onAcknowledged;
  }

  add(event: BusEvent) {
    this.events.add(event);
  }

  has(event: BusEvent) {
    return this.events.has(event);
  }

  list() {
    return [...this.events];
  }

  // Removes event from the bus. It does nothing when it's gone already.
  acknowledge(event: BusEvent) {
    if (this.events.delete(event)) this.onAcknowledged(event);
  }
}
