// Lists the newest events that the event bus has received (see BusEventStore), for the app's
// Performance page.
import type { BusEventStore } from '../../../../busEventStore.ts';
import { Refusal } from '../../../../refusal.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { BusEventsRequestInput } from './busEventsRequestInput.ts';
import { BusEventsRequestOutput } from './busEventsRequestOutput.ts';

export class BusEventsRequestHandler extends RequestHandler {
  private readonly busEvents: BusEventStore | undefined;

  // For a server that stores the events its bus receives (busEvents), if it does.
  constructor(busEvents: BusEventStore | undefined) {
    super();
    this.busEvents = busEvents;
  }

  isMatch(given: RequestInput) {
    return given.method === 'busEvents';
  }

  handle(given: RequestInput) {
    if (!this.busEvents) throw new Refusal("This host server doesn't store the events its event bus receives.");
    const { limit, seen } = new BusEventsRequestInput(given);
    return new BusEventsRequestOutput(this.busEvents.list(limit, seen));
  }
}
