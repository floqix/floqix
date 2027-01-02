// Runs in the main process (see the top of main.ts): something that the hang log says of the app,
// published on the app's event bus (see HangLog): that the page or the main process hung, or that
// the page doesn't respond, or has gone. Nothing subscribes to any of them. They're for the bus's
// store, which keeps them over restarts, and which the Performance page lists (see BusEventStore).
import { BusEvent } from '../../../../../host/src/bus-events/busEvent.ts';
import type { BusEventMetadata } from '../../../../../host/src/protocol/interfaces/BusEventMetadata.ts';

export abstract class HangLogEvent extends BusEvent {
  // What it says, as "Reading an entry" in CLAUDE.md, in this folder's parent, describes each kind.
  readonly details: BusEventMetadata;

  constructor(details: BusEventMetadata) {
    super();
    this.details = details;
  }

  // The details, each number to one decimal place, without those that are left out.
  override metadata() {
    const json = JSON.stringify(this.details, (_name, value: unknown) => (typeof value === 'number' ? Math.round(value * 10) / 10 : value));
    // An object, as details is one.
    return JSON.parse(json) as BusEventMetadata;
  }
}
