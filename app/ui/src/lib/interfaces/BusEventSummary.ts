// An event that an event bus has received, the app's or a host's (see BusEventStore in
// app/host/src/bus-event-store/busEventStore.ts), as a row of the Performance page's table
// shows it, without its details (see BusEventListing, which has them).
export interface BusEventSummary {
  // Tells it from every other event, whichever bus each is from.
  id: string;
  // The name of its class, such as SessionStateChangedEvent.
  type: string;
  // When the bus received it, by the clock of the bus's machine, as a Date.now() time.
  receivedAt: number;
  // Whether it's still on the bus.
  onBus: boolean;
  // When it was removed from the bus, by the same clock, which isn't known of an event that was
  // still on the bus as the app or its host server was killed.
  removedAt?: number;
}
