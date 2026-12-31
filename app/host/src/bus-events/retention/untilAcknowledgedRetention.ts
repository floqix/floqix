// An event that stays on the event bus until it's acknowledged, however long that takes, and
// however many have read it or failed to handle it before (see UnacknowledgedEvents), which tells
// the bus once it's gone.
import type { UnacknowledgedEvents } from '../../event-bus/unacknowledgedEvents.ts';
import type { BusEvent } from '../busEvent.ts';
import { Retention } from './retention.ts';

export class UntilAcknowledgedRetention extends Retention {
  keep(event: BusEvent, unacknowledged: UnacknowledgedEvents) {
    unacknowledged.add(event);
  }

  removeOnceHandled() {}

  async handOver<E extends BusEvent>(event: E, handle: (event: E) => void, unacknowledged: UnacknowledgedEvents) {
    if (unacknowledged.has(event)) await handle(event);
  }
}
