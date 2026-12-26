// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { BusEventListing, BusEventsReading, PerformanceMonitorBridge } from '../../../lib/bridge.ts';

// What the tab shows: the main process's latest reading, once it has given one, those of its
// events that the tab lists, and why it gave none the last time, if it didn't.
type View = { reading: BusEventsReading | undefined; listed: BusEventListing[]; failure: string | undefined };

// The events that the Performance page's Events tab lists, read every second while the tab is
// open. It lists the newest 100 at first, and 100 more each time you ask, so the page stays quick
// however many there are. New events don't push out the oldest that it lists. One BusEventReadings
// reads them for the page, made for it by useBusEventReadings.
export class BusEventReadings {
  // How long after each answer the page asks again, in ms.
  private static readonly INTERVAL_MS = 1_000;

  // How many events it lists at first, and how many more each time you ask.
  static readonly STEP = 100;

  // Asks the main process for the events.
  private readonly readEvents: PerformanceMonitorBridge['readBusEvents'];
  // How many events it lists, when there are as many.
  private wanted = BusEventReadings.STEP;
  private view: View = { reading: undefined, listed: [], failure: undefined };
  private readonly listeners = new Set<() => void>();

  constructor(readEvents: PerformanceMonitorBridge['readBusEvents']) {
    this.readEvents = readEvents;
  }

  // The events for the page that calls it, made once for it, and read through readEvents while
  // the tab is open (open), which draws the page again after each reading that differs from the
  // last.
  static useBusEventReadings(open: boolean, readEvents: PerformanceMonitorBridge['readBusEvents']) {
    const made = useRef<BusEventReadings | null>(null);
    made.current ??= new BusEventReadings(readEvents);
    const readings = made.current;
    useSyncExternalStore(readings.subscribe, readings.snapshot);
    useEffect(() => (open ? readings.readEveryInterval() : undefined), [readings, open]);
    return readings;
  }

  // The events that the tab lists: first those still on the bus, then the rest, each the newest
  // first. It's the same array until one of them has changed or another has come.
  listed() {
    return this.view.listed;
  }

  // How many events there are in all, or undefined until they have been read.
  count() {
    return this.view.reading?.count;
  }

  // How many of them are still on the bus.
  onBus() {
    return this.view.reading?.onBus ?? 0;
  }

  // How many of them the tab doesn't list, which are all older than those it does.
  older() {
    return (this.count() ?? 0) - this.view.listed.length;
  }

  // The event that has the ID id, when the tab lists it.
  find(id: string | null) {
    return this.view.listed.find((event) => event.id === id);
  }

  // Why some events may be missing, in a sentence, or undefined when none are.
  problem() {
    return this.view.failure ?? this.view.reading?.problem;
  }

  // Lists 100 more, or as many as there are.
  showOlder() {
    this.list(this.view.reading, this.view.listed.length + BusEventReadings.STEP);
  }

  // Reads the events now, and again a second after each answer, until the function this gives is
  // called, after which a read under way is passed over.
  readEveryInterval() {
    let open = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = async () => {
      // It asks for 100 more than it lists, so those are there at once when you ask.
      const limit = (Math.ceil(this.wanted / BusEventReadings.STEP) + 1) * BusEventReadings.STEP;
      try {
        const reading = await this.readEvents(limit, this.view.reading?.revision);
        if (open) this.take(reading);
      } catch (error) {
        if (open) this.change({ failure: `Couldn't read the events: ${error instanceof Error ? error.message : String(error)}` });
      }
      if (open) timer = setTimeout(read, BusEventReadings.INTERVAL_MS);
    };
    void read();
    return () => {
      open = false;
      clearTimeout(timer);
    };
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.view;

  // The main process has answered, with null when nothing has changed.
  private take(reading: BusEventsReading | null) {
    if (this.view.failure !== undefined) this.change({ failure: undefined });
    if (!reading) return;
    const oldest = this.view.listed.at(-1)?.id;
    const downToOldest = reading.events.findIndex(({ id }) => id === oldest) + 1;
    this.list(reading, Math.max(this.wanted, downToOldest));
  }

  // Lists the first wanted of the events in reading.
  private list(reading: BusEventsReading | undefined, wanted: number) {
    this.wanted = wanted;
    this.change({ reading, listed: reading?.events.slice(0, wanted) ?? [] });
  }

  private change(what: Partial<View>) {
    this.view = { ...this.view, ...what };
    for (const listener of this.listeners) listener();
  }
}
