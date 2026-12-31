import type { BusEventListing } from '@/lib/bridge';

// An event as a demo's table lists it, with when its row lights up (litAt, a Date.now() time): as
// it comes in while you look, or as you ask for it. It's 0 for one that was there as you opened the
// tab, whose row never does.
export interface ListedEvent extends BusEventListing {
  litAt: number;
}
