// An event as the page would have it: an ID, given in the order the event bus received the events;
// its type, which is its class's name; when the bus received it and, once it's off the bus, when it
// was removed (Date.now() times); and its metadata, the fields that its class adds to those every
// event has (see BusEvent, in host/src/bus-events/).
export interface DemoEvent {
  id: number;
  type: string;
  receivedAt: number;
  removedAt?: number;
  metadata: Record<string, string | number | string[]>;
}
