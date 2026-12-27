// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// the events that the app's own event bus has received (see AppEventBus), as its event store last
// listed them.
import type { BusEventStore } from '../../../../../../host/src/busEventStore.ts';
import { BusEvents } from './busEvents.main.ts';

export class AppBusEvents extends BusEvents {
  readonly busId = 'app';
  private readonly store: BusEventStore;
  // Why the store couldn't list them, the last time.
  private failure: string | undefined;

  // The events that the bus's store has, none until they're read (see refresh).
  constructor(store: BusEventStore) {
    super();
    this.store = store;
  }

  problem() {
    return this.failure === undefined ? undefined : `Couldn't read the events on the app's event bus: ${this.failure}`;
  }

  async refresh(limit: number) {
    try {
      this.keep(this.store.list(limit, this.list()?.revision));
      this.failure = undefined;
    } catch (error) {
      this.failure = String(error instanceof Error ? error.message : error);
    }
  }
}
