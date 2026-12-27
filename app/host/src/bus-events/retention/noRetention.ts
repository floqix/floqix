// An event that only passes through the event bus: all who are subscribed as it's published get
// it, and it's gone once they have handled it, or at once when there's no one.
import type { BusEvent } from '../busEvent.ts';
import { Retention } from './retention.ts';

export class NoRetention extends Retention {
  keep() {}

  removeOnceHandled(handled: Promise<void>, removed: () => void) {
    void handled.then(removed);
  }

  async handOver<E extends BusEvent>(event: E, handle: (event: E) => void) {
    await handle(event);
  }
}
