import type { BusEventsReading } from './BusEventsReading.ts';

// What asking for the newest events that the event buses of the app and its hosts have
// received found: the events (reading, see BusEventsReading), left out when they're those
// whose revision the page has seen already.
export interface BusEventsUpdate {
  reading?: BusEventsReading;
}
