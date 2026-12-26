import type { BusItem } from './demoBus';

// Events by the day they happened on, as the side panel lists what Claude made in a session.
export class EventDays {
  // The days of items, in the order the items come in, each with its midnight (start, a Date.now()
  // time) and its items.
  static of(items: BusItem[]) {
    const days = Map.groupBy(items, (item) => new Date(item.is === 'outage' ? item.to : item.occurredAt).setHours(0, 0, 0, 0));
    return [...days].map(([start, itsItems]) => ({ start, items: itsItems }));
  }
}
