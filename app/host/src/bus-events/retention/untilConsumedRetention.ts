// An event that stays on the event bus until the first subscriber has consumed it, however long
// that takes, and that no other gets (see UnconsumedEvents), which tells the bus once it's gone.
import type { UnconsumedEvents } from '../../event-bus/unconsumedEvents.ts';
import type { BusEvent } from '../busEvent.ts';
import { Retention } from './retention.ts';

export class UntilConsumedRetention extends Retention {
  keep(event: BusEvent, unconsumed: UnconsumedEvents) {
    unconsumed.add(event);
  }

  removeOnceHandled() {}

  async handOver<E extends BusEvent>(event: E, handle: (event: E) => void, unconsumed: UnconsumedEvents) {
    await unconsumed.consume(event, handle);
  }
}
