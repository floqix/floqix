import type { BusEventMetadata } from './BusEventMetadata.ts';
import type { BusEventSummary } from './BusEventSummary.ts';

// An event that an event bus has received, as the Performance page lists it (see
// BusEventSummary), with the details its class has (metadata).
export interface BusEventListing extends BusEventSummary {
  metadata: BusEventMetadata;
}
