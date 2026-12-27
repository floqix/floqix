// An event that an event bus has received, the app's or a host server's, as its store keeps it
// (see BusEventStore): what both the store's rows and what it lists of them have.
export interface ReceivedBusEvent {
  // Its ID in that store, which no other event there has had.
  id: number;
  // Its class's name, such as SessionStateChangedEvent.
  type: string;
  // When the bus received it, by the clock of the bus's machine, in ms since 1970.
  receivedAt: number;
  // When it was removed from the bus, by the same clock. An event that was still on the bus as
  // its program was killed has none, as no one knows when that was.
  removedAt?: number;
}
