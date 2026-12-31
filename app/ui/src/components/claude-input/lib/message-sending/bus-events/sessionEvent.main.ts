// Runs in the main process (see the top of main.ts): something that has happened in a session,
// published on the app's event bus (see AppEventBus): you've sent it something
// (SessionInputEvent), or its state has changed (SessionStateChangedEvent). ConcurrencyManager
// subscribes to them all.
import { BusEvent } from '../../../../../../../host/src/bus-events/busEvent.ts';

export abstract class SessionEvent extends BusEvent {
  // The ID of the session's tab.
  readonly tabId: number;

  constructor(tabId: number) {
    super();
    this.tabId = tabId;
  }
}
