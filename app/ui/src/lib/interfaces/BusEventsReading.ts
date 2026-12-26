import type { BusEventListing } from './BusEventListing.ts';

// The events that the event buses of the app's hosts, the local machine's too, have received, as
// one list, as the main process read them for the Performance page (see BusEventReader).
export interface BusEventsReading {
  // The newest, up to as many as the page asked for: first those still on a bus, then the rest,
  // each the newest first.
  events: BusEventListing[];
  // How many events there are in all, and how many of them are still on a bus.
  count: number;
  onBus: number;
  // Why a host's events couldn't be read, though the app is connected to it, or why the local
  // machine's couldn't.
  problem?: string;
  // Tells this reading from any other, for the page to say which one it has.
  revision: string;
}
