import type { BusEventMetadata } from '../interfaces/BusEventMetadata.ts';

// An event on the event bus (see EventBus): something that has happened, for whoever
// subscribes to it. Each kind is a class of its own that extends this one with its details,
// named for what happened, and a subscriber to a class gets the events of the classes that
// extend it too. All its subscribers get the same event, so its fields are read-only. The
// events of a process, which the app gets, are another thing (see ProcessEvent in
// protocol.ts).

// How long an event stays on the bus (see BusEvent.retention).
type Retention = 'none' | 'until-consumed';

export abstract class BusEvent {
  // When it happened, in milliseconds since the Unix epoch, as a subscriber may get it later.
  readonly occurredAt = Date.now();

  // What removes the event from the bus. With none, which each kind has unless it says
  // otherwise, the event only passes through: all who are subscribed as it's published get it,
  // and it's gone once they have handled it, or at once when there's no one. With
  // until-consumed, it stays until the first subscriber has consumed it, however long that
  // takes, and no other gets it (see UnconsumedEvents).
  readonly retention: Retention = 'none';

  // The event's details, as JSON can hold them, for whoever looks at them once it's gone (see
  // BusEventStore): the fields that its class adds to those here. A class overrides this when one
  // of its fields isn't data, or reads better another way.
  metadata(): BusEventMetadata {
    const { occurredAt, retention, ...details }: BusEvent = this;
    return details;
  }
}
