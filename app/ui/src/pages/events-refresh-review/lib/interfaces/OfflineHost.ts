import type { BusEventListing } from '@/lib/bridge';

// A made-up SSH host that the app can't reach: its name, since when (a Date.now() time), and the
// events that its event bus has received since, which the app reads once it's back.
export interface OfflineHost {
  name: string;
  since: number;
  missed: BusEventListing[];
}
