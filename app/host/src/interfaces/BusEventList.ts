import type { BusEventCounts } from './BusEventCounts.ts';
import type { StoredBusEvent } from './StoredBusEvent.ts';

// The newest of the events that an event bus has received, as its store has them (see
// BusEventStore.list), with how many it has in all, and how many of them are still on the bus.
export interface BusEventList extends BusEventCounts {
  // As many as were asked for: first those still on the bus, then the rest, each the newest
  // first.
  events: StoredBusEvent[];
  // Tells this list from any other, such as the one there is once another event has come, or
  // one of these has been removed.
  revision: string;
}
