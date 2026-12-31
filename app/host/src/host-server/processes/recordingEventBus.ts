// An EventBus for the tests, which records each event as it's published (events), so a test can
// read what was published right away, rather than wait for it as a subscriber does.
import type { BusEvent } from '../../bus-events/busEvent.ts';
import { EventBus } from '../../event-bus/eventBus.ts';

export class RecordingEventBus extends EventBus {
  readonly events: BusEvent[] = [];

  override publish(event: BusEvent) {
    this.events.push(event);
    super.publish(event);
  }
}
