import type { ReceivedBusEvent } from './ReceivedBusEvent.ts';

// An event as the database of BusEventStore has it, with its metadata as JSON (see
// BusEventStore.metadataOf), whether it's on the bus as 1 or 0, and when it was removed from it,
// or null when that isn't known yet.
export interface BusEventRow extends ReceivedBusEvent {
  metadata: string;
  onBus: number;
  removedAt: number | null;
}
