// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// the reader of each session (see SessionReader), by the ID of its tab.
import type { EventBus } from '../../../../../../../host/src/event-bus/eventBus.ts';
import type { SessionInputEvent } from '../bus-events/sessionInputEvent.main.ts';
import { SessionReader } from './session-reader/sessionReader.main.ts';

export class SessionReaders {
  private readonly bus: EventBus;
  private readonly dispatch: (event: SessionInputEvent) => void;
  private readonly readers = new Map<number, SessionReader>();

  // None yet. Each reads from bus, and hands what it reads to dispatch.
  constructor(bus: EventBus, dispatch: (event: SessionInputEvent) => void) {
    this.bus = bus;
    this.dispatch = dispatch;
  }

  // The reader of the session of the tab with the ID tabId, the same one until it's forgotten.
  of(tabId: number) {
    const known = this.readers.get(tabId);
    if (known) return known;
    const reader = new SessionReader(tabId, this.bus, this.dispatch);
    this.readers.set(tabId, reader);
    return reader;
  }

  // Forgets the reader of the session of the tab with the ID tabId, as the tab is deleted.
  forget(tabId: number) {
    this.readers.delete(tabId);
  }
}
