// An event that a host's event bus has received (see BusEventStore in
// app/host/src/busEventStore.ts), as the Performance page lists it.
export interface BusEventListing {
  // Tells it from every other event, whichever host each is from.
  id: string;
  // The name of its class, such as SessionStateChangedEvent.
  type: string;
  // The details its class has, by the names of their fields.
  metadata: Record<string, unknown>;
  // When the bus received it, by the host's clock, as a Date.now() time.
  receivedAt: number;
  // Whether it's still on the bus.
  onBus: boolean;
  // When it was removed from the bus, by the same clock, which isn't known of an event that was
  // still on the bus as its host server was killed.
  removedAt?: number;
}
