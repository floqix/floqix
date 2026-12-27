import type { BusEventMetadata } from './BusEventMetadata.ts';
import type { ReceivedBusEvent } from './ReceivedBusEvent.ts';

// An event that an event bus has received, the app's or a host server's, as its store has it (see
// BusEventStore).
export interface StoredBusEvent extends ReceivedBusEvent {
  // Its details, by the names of its class's fields (see BusEvent.metadata), with only the start
  // of each long string, and without the bytes of images.
  metadata: BusEventMetadata;
  // Whether it's still on the bus.
  onBus: boolean;
  // When it was removed from the bus, by the same clock. An event that was still on the bus as
  // its program was killed has none, as no one knows when that was.
  removedAt?: number;
}
