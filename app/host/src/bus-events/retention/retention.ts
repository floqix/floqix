// How long an event stays on the event bus (see BusEvent.retention), with what the bus does
// differently for it: whether it keeps the event until it's acknowledged, when it's gone from the
// bus, and whether a subscriber still gets it once it's its turn. Each kind is a class of its own:
// NoRetention, which an event has unless it says otherwise, and UntilAcknowledgedRetention.
import type { UnacknowledgedEvents } from '../../event-bus/unacknowledgedEvents.ts';
import type { BusEvent } from '../busEvent.ts';

export abstract class Retention {
  // Keeps event, just published, on the bus in unacknowledged, where it stays until it's
  // acknowledged.
  abstract keep(event: BusEvent, unacknowledged: UnacknowledgedEvents): void;

  // Calls removed once event is gone from the bus, when that's once every subscriber has
  // handled it (handled).
  abstract removeOnceHandled(handled: Promise<void>, removed: () => void): void;

  // Has handle, a subscriber's, take event, and resolves once it's done with it.
  abstract handOver<E extends BusEvent>(event: E, handle: (event: E) => void, unacknowledged: UnacknowledgedEvents): Promise<void>;
}
