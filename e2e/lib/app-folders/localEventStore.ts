import path from 'node:path';
import { mock } from 'node:test';
import type { BusEvent } from '../../../app/host/src/bus-events/busEvent.ts';
import { BusEventStore } from '../../../app/host/src/bus-event-store/busEventStore.ts';

// The event store of the app's host server on the local machine, whose events the Performance
// page's Events tab lists (see BusEventStore in app/host/src/), for a test to add some to, each
// at the time it says. It writes to the store as another copy of the app with the same data
// folder does, so a test can add events before the app starts and while it runs.
export class LocalEventStore {
  private readonly store: BusEventStore;

  // The store in data, the app's data folder.
  constructor(data: string) {
    this.store = new BusEventStore(() => path.join(data, 'host-server'), (problem) => {
      throw new Error(problem);
    });
  }

  // Adds event, which the event bus received at receivedAt and removed at removedAt, both
  // Date.now() times, or which is still on the bus, without removedAt.
  add(event: BusEvent, { receivedAt, removedAt }: { receivedAt: number; removedAt?: number }) {
    LocalEventStore.at(receivedAt, () => this.store.received(event));
    if (removedAt !== undefined) LocalEventStore.at(removedAt, () => this.store.removed(event));
  }

  // Closes its file, so its folder can be deleted.
  close() {
    this.store.close();
  }

  // Does change while the clock says time, as the store takes an event's times from the clock.
  private static at(time: number, change: () => void) {
    const clock = mock.method(Date, 'now', () => time);
    try {
      change();
    } finally {
      clock.mock.restore();
    }
  }
}
