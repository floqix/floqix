// The events that the event bus of each mock host has received, for the Performance page's Events
// tab (see BusEventStore in app/host/src/bus-event-store/busEventStore.ts). Before the app
// started, a session there did a turn in which Claude asked for your permission, and another
// has just started one: that event is still on the bus, as few of a real host's ever are for
// long enough to be seen.
import type { BusEventList } from '../../../../../../../host/src/protocol/interfaces/BusEventList.ts';
import type { StoredBusEvent } from '../../../../../../../host/src/protocol/interfaces/StoredBusEvent.ts';

export class MockBusEvents {
  private static readonly STARTED_AT = Date.now();

  // What the sessions did, the last first: how long before the app started, in seconds, and the
  // metadata of the event that it was.
  private static readonly CHANGES = [
    { ago: 0, process: 'floqix-mock-tab2', sessionId: '5a0c7be1-3d42-4f8e-9b16-d27c40e8f3a5', state: 'running' },
    { ago: 1790, process: 'floqix-mock-tab1', sessionId: 'c94e2f60-7a1b-4d35-8e0f-16b3a5d9c872', state: 'idle', previousState: 'running' },
    { ago: 1806, process: 'floqix-mock-tab1', sessionId: 'c94e2f60-7a1b-4d35-8e0f-16b3a5d9c872', state: 'running', previousState: 'requires_action' },
    { ago: 1815, process: 'floqix-mock-tab1', sessionId: 'c94e2f60-7a1b-4d35-8e0f-16b3a5d9c872', state: 'requires_action', previousState: 'running' },
    { ago: 1840, process: 'floqix-mock-tab1', sessionId: 'c94e2f60-7a1b-4d35-8e0f-16b3a5d9c872', state: 'running' },
  ];

  // The first of them, up to limit, all of them without one.
  static list(limit: number = MockBusEvents.CHANGES.length): BusEventList {
    const events = MockBusEvents.CHANGES.map(({ ago, ...metadata }, index): StoredBusEvent => {
      const id = MockBusEvents.CHANGES.length - index;
      const receivedAt = MockBusEvents.STARTED_AT - ago * 1000;
      const event = { id, type: 'SessionStateChangedEvent', metadata, receivedAt };
      return index === 0 ? { ...event, onBus: true } : { ...event, onBus: false, removedAt: receivedAt + 1 };
    });
    return { events: events.slice(0, limit), count: events.length, onBus: 1, revision: `mock-${limit}` };
  }
}
