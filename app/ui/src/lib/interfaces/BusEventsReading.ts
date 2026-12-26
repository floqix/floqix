import type { BusEventListing } from './BusEventListing.ts';

// The events that the app's own event bus and that of each of its hosts, the local machine's too,
// have received, as one list, as the main process read them for the Performance page (see
// BusEventReader).
export interface BusEventsReading {
  // The newest, up to as many as the page asked for: first those still on a bus, then the rest,
  // each the newest first.
  events: BusEventListing[];
  // How many events there are in all, and how many of them are still on a bus.
  count: number;
  onBus: number;
  // Why the app's own events couldn't be read, or a host's, though the app is connected to it, or
  // the local machine's.
  problem?: string;
  // Tells this reading from any other, for the page to say which one it has.
  revision: string;
}
