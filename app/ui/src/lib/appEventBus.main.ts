// Runs in the main process (see the top of main.ts): the app's own event bus, where a part of
// the main process publishes what has happened, and others subscribe to it, as the parts of a
// host server do on the bus there. It's the same EventBus, run from the host server's code, and
// its events extend the same BusEvent (see "The event bus" in app/host/CLAUDE.md, at the
// repository's root). An event never leaves the bus it's published on: when something is for a
// host, such as a message in a session there, a subscriber here sends it to the host server,
// which publishes an event of its own (see "The app's event bus" in CLAUDE.md, beside this
// file).
import { app } from 'electron';
import { BusEventStore } from '../../../host/src/bus-event-store/busEventStore.ts';
import { EventBus } from '../../../host/src/event-bus/eventBus.ts';

export class AppEventBus {
  // What the bus has received, on disk, for the Performance page to list. main.ts sets the app's
  // data folder only once it has imported this, so the store asks for it as it needs it.
  static readonly store = new BusEventStore(() => app.getPath('userData'), AppEventBus.log);

  static readonly bus = new EventBus(AppEventBus.log, AppEventBus.store);

  static {
    app.on('quit', () => AppEventBus.store.close());
  }

  private static log(message: string) {
    console.error(message);
  }
}
