// An event as the app would have it once a host server had sent it on (see BusEvent, in
// host/src/bus-events/): its type, which is its class's name, when it happened by its host's
// clock (occurredAt, a Date.now() time), and the details that its class adds to those. The app
// adds its ID, given in the order the events reach it, the host whose event bus it was published
// on, and, for one that came while a demo ran, when it came (arrivedAt).
export interface DemoEvent {
  is: 'event';
  id: number;
  hostId: number;
  type: string;
  occurredAt: number;
  details: Record<string, string | number>;
  arrivedAt?: number;
}
