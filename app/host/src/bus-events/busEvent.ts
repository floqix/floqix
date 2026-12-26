// An event on the event bus (see EventBus): something that has happened, for whoever
// subscribes to it. Each kind is a class of its own that extends this one with its details,
// named for what happened, and a subscriber to a class gets the events of the classes that
// extend it too. All its subscribers get the same event, so its fields are read-only. The
// events of a process, which the app gets, are another thing (see ProcessEvent in
// protocol.ts).
export abstract class BusEvent {
  // When it happened, in milliseconds since the Unix epoch, as a subscriber may get it later.
  readonly occurredAt = Date.now();
}
