// Its imports come by their path rather than through @/, and with their extension, as the main
// process puts the events of every event bus in this order too (see BusEventReader).
import type { BusEventSummary } from '../../../lib/interfaces/BusEventSummary.ts';

// The order that the Performance page's Events tab lists events in: those still on a bus before the
// rest, so one that never leaves it stays in sight, and each the newest first.
export class BusEventOrder {
  // Below 0 when a comes before b, and above it when it comes after, as sort takes it.
  static compare(a: BusEventSummary, b: BusEventSummary) {
    return Number(b.onBus) - Number(a.onBus) || b.receivedAt - a.receivedAt;
  }
}
