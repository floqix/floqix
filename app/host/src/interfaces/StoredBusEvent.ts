// An event that the event bus of a host server has received, as its store of them has it (see
// BusEventStore).
export interface StoredBusEvent {
  // Its ID in that store, which no other event there has had.
  id: number;
  // Its class's name, such as SessionStateChangedEvent.
  type: string;
  // The details its class has, by the names of their fields, without what every event has (see
  // BusEvent).
  metadata: Record<string, unknown>;
  // When the bus received it, by the host's clock, in ms since 1970.
  receivedAt: number;
  // Whether it's still on the bus.
  onBus: boolean;
  // When it was removed from the bus, by the same clock. An event that was still on the bus as
  // its host server was killed has none, as no one knows when that was.
  removedAt?: number;
}
