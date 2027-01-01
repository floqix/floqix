// Lists the newest events that the event bus has received (see BusEventStore), for the app's
// Performance page.
import type { BusEventStore } from '../../../../bus-event-store/busEventStore.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { BusEventsRequestInput } from './busEventsRequestInput.ts';
import { BusEventsRequestOutput } from './busEventsRequestOutput.ts';

export class BusEventsRequestHandler extends RequestHandler {
  private readonly busEvents: BusEventStore;

  // For a server that stores the events its bus receives in busEvents.
  constructor(busEvents: BusEventStore) {
    super();
    this.busEvents = busEvents;
  }

  isMatch(given: RequestInput) {
    return given.method === 'busEvents';
  }

  handle(given: RequestInput) {
    const { limit, seen } = new BusEventsRequestInput(given);
    return new BusEventsRequestOutput(this.busEvents.list(limit, seen));
  }
}
