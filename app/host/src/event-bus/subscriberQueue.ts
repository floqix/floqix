// The events that one subscriber to the event bus has still to handle (see EventBus), in the
// order they were published. It handles one at a time, the next only once it's done with the
// one before. The event loop gets to go on before each, so however many wait, the server takes
// in what claude prints and what the app asks for in between. One that the subscriber fails to
// handle is logged, and it goes on to the next.
import { setImmediate as yieldToEventLoop } from 'node:timers/promises';
import type { BusEvent } from '../bus-events/busEvent.ts';

export class SubscriberQueue<E extends BusEvent> {
  private readonly handle: (event: E) => void | Promise<void>;
  private readonly log: (message: string) => void;
  // Resolves once the subscriber has handled every event added so far, so each event added
  // waits for the ones before it, and is let go once it's handled.
  private handled = Promise.resolve();
  // Set once the subscriber has unsubscribed, after which it handles none of those that wait.
  private ended = false;

  // The queue of the subscriber whose handle takes each event, which tells log of each that
  // handle fails on.
  constructor(handle: (event: E) => void | Promise<void>, log: (message: string) => void) {
    this.handle = handle;
    this.log = log;
  }

  add(event: E) {
    this.handled = this.handled.then(() => this.handOver(event));
  }

  end() {
    this.ended = true;
  }

  private async handOver(event: E) {
    await yieldToEventLoop();
    if (this.ended) return;
    try {
      await this.handle(event);
    } catch (error) {
      this.log(`a subscriber failed to handle ${event.constructor.name}: ${error instanceof Error ? error.stack : String(error)}`);
    }
  }
}
