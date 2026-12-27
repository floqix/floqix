// An event that an event bus has received, the app's or a host server's, as its store has it (see
// BusEventStore).
export interface StoredBusEvent {
  // Its ID in that store, which no other event there has had.
  id: number;
  // Its class's name, such as SessionStateChangedEvent.
  type: string;
  // Its details, by the names of its class's fields (see BusEvent.metadata), with only the start
  // of each long string, and without the bytes of images.
  metadata: Record<string, unknown>;
  // When the bus received it, by the clock of the bus's machine, in ms since 1970.
  receivedAt: number;
  // Whether it's still on the bus.
  onBus: boolean;
  // When it was removed from the bus, by the same clock. An event that was still on the bus as
  // its program was killed has none, as no one knows when that was.
  removedAt?: number;
}
