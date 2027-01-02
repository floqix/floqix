// An event on the event bus (see EventBus): something that has happened, for whoever
// subscribes to it. Each kind is a class of its own that extends this one with its details,
// named for what happened, and a subscriber to a class gets the events of the classes that
// extend it too. All its subscribers get the same event, so its fields are read-only. The
// events of a process, which the app gets, are another thing (see ProcessEvent in
// protocol/interfaces/).
import type { BusEventMetadata } from '../protocol/interfaces/BusEventMetadata.ts';
import { NoRetention } from './retention/noRetention.ts';
import type { Retention } from './retention/retention.ts';

export abstract class BusEvent {
  // When it happened, in milliseconds since the Unix epoch, as a subscriber may get it later.
  readonly occurredAt = Date.now();

  // What removes the event from the bus. With NoRetention, which each kind has unless it says
  // otherwise, the event only passes through: all who are subscribed as it's published get it,
  // and it's gone once they have handled it, or at once when there's no one. With
  // UntilAcknowledgedRetention, it stays until it's acknowledged, however long that takes, and
  // whoever subscribes or reads the bus meanwhile gets it too (see UnacknowledgedEvents).
  readonly retention: Retention = new NoRetention();

  // The event's details, as JSON can hold them, for whoever looks at them once it's gone (see
  // BusEventStore): the fields that its class adds to those here. A class overrides this when one
  // of its fields isn't data, or reads better another way.
  metadata(): BusEventMetadata {
    const { occurredAt, retention, ...details }: BusEvent = this;
    return details;
  }
}
