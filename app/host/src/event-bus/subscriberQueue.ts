// The events that one subscriber to the event bus has still to handle (see EventBus), in the
// order they were published. It handles one at a time, the next only once it's done with the
// one before. The event loop gets to go on before each, so however many wait, the program goes
// on with the rest of its work in between, as the host server does with what claude prints and
// what the app asks for. One that the subscriber fails to handle is logged, and it goes on to
// the next. One that stays on the bus until it's acknowledged is passed over when that happened
// before its turn (see UnacknowledgedEvents).
import { setImmediate as yieldToEventLoop } from 'node:timers/promises';
import type { BusEvent } from '../bus-events/busEvent.ts';
import type { UnacknowledgedEvents } from './unacknowledgedEvents.ts';

export class SubscriberQueue<E extends BusEvent> {
  private readonly handle: (event: E) => void;
  private readonly unacknowledged: UnacknowledgedEvents;
  private readonly log: (message: string) => void;
  // Resolves once the subscriber has handled every event added so far, so each event added
  // waits for the ones before it, and is let go once it's handled.
  private handled = Promise.resolve();
  // Set once the subscriber has unsubscribed, after which it handles none of those that wait.
  private ended = false;

  // The queue of the subscriber whose handle takes each event. unacknowledged has the events on
  // the bus that stay until they're acknowledged, and log is told of each event that handle fails
  // on.
  constructor(handle: (event: E) => void, unacknowledged: UnacknowledgedEvents, log: (message: string) => void) {
    this.handle = handle;
    this.unacknowledged = unacknowledged;
    this.log = log;
  }

  // Resolves once the subscriber is done with event: it has handled it, failed to, passed it over,
  // or unsubscribed before its turn.
  add(event: E) {
    this.handled = this.handled.then(() => this.handOver(event));
    return this.handled;
  }

  end() {
    this.ended = true;
  }

  private async handOver(event: E) {
    await yieldToEventLoop();
    if (this.ended) return;
    try {
      await event.retention.handOver(event, this.handle, this.unacknowledged);
    } catch (error) {
      this.log(`a subscriber failed to handle ${event.constructor.name}: ${error instanceof Error ? error.stack : String(error)}`);
    }
  }
}
