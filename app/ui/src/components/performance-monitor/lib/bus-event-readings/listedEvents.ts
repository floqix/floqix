import type { BusEventListing, BusEventsReading } from '../../../../lib/bridge.ts';
import { BusEventOrder } from '../busEventOrder.ts';

// Which events the Events tab lists, out of those that the page has read: the newest 100 at first,
// and 100 more each time you ask, so the page stays quick however many there are.
//
// Only a refresh has new ones come in (refresh). A reading that's for older ones alone has those
// that came in meanwhile too, but they're left out (addOlder), so they come in with the next
// refresh, which says how many there are.
export class ListedEvents {
  // How many events it lists at first, and how many more each time you ask.
  static readonly STEP = 100;

  // How many it lists, when there are as many.
  private wanted = ListedEvents.STEP;
  // The events that the page has, in the order that they're listed in (see BusEventOrder), and how
  // many older ones there are for it to read.
  private events: BusEventListing[] = [];
  private unread = 0;
  // The first wanted of them.
  private shown: BusEventListing[] = [];
  // Every event that the page has had, by its ID, as it was last read, and when those that came in
  // with a refresh did.
  private readonly had = new Map<string, BusEventListing>();
  private readonly arrivals = new Map<string, number>();

  // Those it lists. It's the same array until it lists others, or they're refreshed.
  listed() {
    return this.shown;
  }

  // How many older ones there are.
  older() {
    return this.events.length - this.shown.length + this.unread;
  }

  // The event that has the ID id, once the page has had it, so the one that you've opened is still
  // there when so many have come in since that it's no longer listed. Those on the bus always come
  // first, so when it was among them and isn't there any more, it has left the bus.
  find(id = '') {
    const event = this.had.get(id);
    return event?.onBus && !this.events.includes(event) ? { ...event, onBus: false } : event;
  }

  // When the event that has the ID id came in, as a Date.now() time, if a refresh brought it.
  arrivedAt(id: string) {
    return this.arrivals.get(id);
  }

  // How many events the page asks for: 100 more than it lists, so those are there at once when you
  // ask for them.
  limit() {
    return (Math.ceil(this.wanted / ListedEvents.STEP) + 1) * ListedEvents.STEP;
  }

  // Lists what's in reading, for which the page asked for up to limit events. With arrivedAt, those
  // that it hasn't had before came in then. Up to 100 new ones don't push out the oldest that it
  // lists.
  refresh(reading: BusEventsReading, limit: number, arrivedAt?: number) {
    if (arrivedAt !== undefined) for (const { id } of reading.events) if (!this.had.has(id)) this.arrivals.set(id, arrivedAt);
    const oldest = this.shown.at(-1)?.id;
    this.wanted = Math.max(this.wanted, reading.events.findIndex(({ id }) => id === oldest) + 1);
    this.events = [];
    this.add(reading.events, reading, limit);
    this.shown = this.events.slice(0, this.wanted);
  }

  // Lists 100 more, or as many as the page has.
  showOlder() {
    this.wanted += ListedEvents.STEP;
    this.shown = this.events.slice(0, this.wanted);
  }

  // Adds those of reading that come after all that the page has. It asked for up to limit events.
  addOlder(reading: BusEventsReading, limit: number) {
    const last = this.events.at(-1);
    const ids = new Set(this.events.map(({ id }) => id));
    const older = reading.events.filter((event) => !ids.has(event.id) && (!last || BusEventOrder.compare(last, event) <= 0));
    this.add(older, reading, limit);
    if (this.shown.length < this.wanted) this.shown = this.events.slice(0, this.wanted);
  }

  // Whether there are older ones for the page to read.
  hasUnread() {
    return this.unread > 0;
  }

  // Whether it lists fewer than you've asked for, though there are more.
  isShort() {
    return this.hasUnread() && this.shown.length < this.wanted;
  }

  // Adds events of reading at the end of those that the page has. A reading with fewer than the
  // page asked for has all that can be read now, however many it counts, as a host that's offline
  // can't list more than it last did.
  private add(events: BusEventListing[], reading: BusEventsReading, limit: number) {
    for (const event of events) this.had.set(event.id, event);
    this.events = [...this.events, ...events];
    this.unread = reading.events.length < limit ? 0 : reading.count - reading.events.length;
  }
}
