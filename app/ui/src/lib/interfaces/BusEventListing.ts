import type { BusEventMetadata } from '../../../../host/src/protocol/interfaces/BusEventMetadata.ts';
import type { BusEventSummary } from './BusEventSummary.ts';

// An event that an event bus has received, the app's or a host's (see BusEventStore in
// app/host/src/bus-event-store/busEventStore.ts), as the Performance page lists it: what its
// row shows (BusEventSummary), and its details.
export interface BusEventListing extends BusEventSummary {
  // The details its class has, by the names of their fields, with only the start of each long
  // string, and without the bytes of images.
  metadata: BusEventMetadata;
}
