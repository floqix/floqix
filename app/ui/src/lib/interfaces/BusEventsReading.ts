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
  // Why some events may be missing, in a sentence or more: which containers and SSH hosts the app
  // couldn't reach, and why the app's own events, the local machine's or those of a host that it's
  // connected to couldn't be read.
  problem?: string;
  // Tells this reading from any other, for the page to say which one it has.
  revision: string;
}
