import type { ReceivedBusEvent } from '../protocol/interfaces/ReceivedBusEvent.ts';

// An event as the store's database has it (see BusEventStore): its metadata as JSON, and whether
// it's on the bus as 1 or 0. The database says null for a removedAt it hasn't got, which the store
// leaves out as it reads it.
export interface BusEventRow extends ReceivedBusEvent {
  metadata: string;
  onBus: number;
}
