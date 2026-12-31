import type { BusEventListing } from '@/lib/bridge';

// What a read of a demo's event buses finds (see DemoBus), as the main process's does in the app
// (see BusEventsReading).
export interface DemoReading {
  // Every event that the app can see: first those still on a bus, then the rest, each the newest
  // first.
  events: BusEventListing[];
  // Why some may be missing, in a sentence, left out when none are.
  missing?: string;
  // Tells this reading from any other.
  revision: string;
}
