import type { StoredBusEvent } from './StoredBusEvent.ts';

// The newest of the events that the event bus of a host server has received, as its store of
// them has them (see BusEventStore.list).
export interface BusEventList {
  // As many as were asked for: first those still on the bus, then the rest, each the newest
  // first.
  events: StoredBusEvent[];
  // How many events the store has in all, and how many of them are still on the bus.
  count: number;
  onBus: number;
  // Tells this list from any other, such as the one there is once another event has come, or
  // one of these has been removed.
  revision: string;
}
