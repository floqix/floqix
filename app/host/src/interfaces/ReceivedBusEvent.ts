// What the store of an event bus has of every event it has received, whether it's still on the
// bus or not (see BusEventStore).
export interface ReceivedBusEvent {
  // Its ID in that store, which no other event there has had.
  id: number;
  // Its class's name, such as SessionStateChangedEvent.
  type: string;
  // When the bus received it, by the clock of the bus's machine, in ms since 1970.
  receivedAt: number;
}
