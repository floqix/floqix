// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import { useEffect, useRef } from 'react';
import type { BusEventsReading, BusEventsUpdate, PerformanceMonitorBridge } from '../../../../lib/bridge.ts';
import { ChangeNotifier } from '../../../../lib/changeNotifier.ts';
import { ListedEvents } from './listedEvents.ts';
import { NewEventsWords } from './newEventsWords.ts';

// What the tab says of its events: the main process's last reading that refreshed them, and when
// that was, once there has been one; why some may be missing, when they may; whether a refresh is
// under way; and for a while after a Refresh, what came of it.
type View = { reading?: BusEventsReading; readAt?: number; problem?: string; refreshing: boolean; refreshed?: string };

// The events that the Performance page's Events tab lists (see ListedEvents). As the user asked,
// they're read once as the tab opens, and after that only as you press Refresh, so nothing in the
// table moves or changes by itself. Listing older ones reads those alone. One BusEventReadings reads
// them for the page, made for it by useBusEventReadings.
export class BusEventReadings {
  // How many events it lists at first, and how many more each time you ask.
  static readonly STEP = ListedEvents.STEP;

  // How long a Refresh is shown to be under way at the least, so there's time to see it, and for how
  // long it then says what came of it, in ms.
  private static readonly REFRESHING_MS = 600;
  private static readonly REFRESHED_MS = 5_000;

  // Asks the main process for the events.
  private readonly readEvents: PerformanceMonitorBridge['readBusEvents'];
  private readonly events = new ListedEvents();
  private view: View = { refreshing: false };
  private readonly changes = new ChangeNotifier();
  // Aborted as the tab closes, and a new one as it opens.
  private visit = new AbortController();
  // Takes what came of a Refresh away again.
  private timer?: ReturnType<typeof setTimeout>;

  constructor(readEvents: PerformanceMonitorBridge['readBusEvents']) {
    this.readEvents = readEvents;
  }

  // The events for the page that calls it, made once for it, and read through readEvents as the tab
  // opens (open), which draws the page again after each change.
  static useBusEventReadings(open: boolean, readEvents: PerformanceMonitorBridge['readBusEvents']) {
    const made = useRef<BusEventReadings>(null);
    made.current ??= new BusEventReadings(readEvents);
    const readings = made.current;
    ChangeNotifier.useChanges(readings.changes);
    useEffect(() => (open ? readings.open() : undefined), [readings, open]);
    return readings;
  }

  // The events that the tab lists: first those still on the bus, then the rest, each the newest
  // first. It's the same array until one of them has changed or it lists others.
  listed() {
    return this.events.listed();
  }

  // How many older ones it can list.
  older() {
    return this.events.older();
  }

  // The event that has the ID id, once the page has read it.
  find(id?: string) {
    return this.events.find(id);
  }

  // When the event that has the ID id came in, as a Date.now() time, if a Refresh brought it.
  arrivedAt(id: string) {
    return this.events.arrivedAt(id);
  }

  // How many events there are in all, as of the last refresh, or undefined until there has been one.
  count() {
    return this.view.reading?.count;
  }

  // How many of them were still on the bus then.
  onBus() {
    return this.view.reading?.onBus ?? 0;
  }

  // When that was, as a Date.now() time.
  readAt() {
    return this.view.readAt;
  }

  // Why some events may be missing, in a sentence or more, or undefined when none are.
  problem() {
    return this.view.problem;
  }

  // Whether the events are being read, as the tab opens or for a Refresh.
  isRefreshing() {
    return this.view.refreshing;
  }

  // What came of the last Refresh, for a few seconds after it, such as "3 new events".
  refreshed() {
    return this.view.refreshed;
  }

  // The tab has opened: reads the events once, until the function that this gives is called, as the
  // tab closes, after which what's still under way is passed over.
  open() {
    const visit = new AbortController();
    this.visit = visit;
    void this.read(false);
    return () => {
      visit.abort();
      clearTimeout(this.timer);
      this.change({ refreshing: false, refreshed: undefined });
    };
  }

  // Reads the events again, as you press Refresh, unless they're being read already.
  refresh() {
    if (this.view.refreshing) return;
    clearTimeout(this.timer);
    void this.read(true);
  }

  // Lists 100 more, or as many as there are: at once as far as the page has them, and the rest as
  // soon as they've been read, with 100 more for the next time.
  showOlder() {
    this.events.showOlder();
    this.changes.notify();
    if (this.events.hasUnread()) void this.readOlder(this.events.limit());
  }

  // Reads the newest events, and lists them unless the tab has closed. As the tab opens, that's as
  // quick as it can be. As you press Refresh (pressed), the app first tries again to reach the hosts
  // that are offline, which can take seconds; the rows that come in light up; and it says what came
  // of it.
  private async read(pressed: boolean) {
    const { signal } = this.visit;
    const limit = this.events.limit();
    const had = this.count();
    this.change({ refreshing: true, refreshed: undefined });
    const asked = this.readEvents({ limit, seen: this.view.reading?.revision, reconnects: pressed });
    const [answer] = await Promise.allSettled([asked, pressed ? BusEventReadings.after(BusEventReadings.REFRESHING_MS) : undefined]);
    if (signal.aborted) return;
    if (answer.status === 'fulfilled') this.take(answer.value, limit, pressed ? Date.now() : undefined);
    else this.fail(answer.reason);
    this.change({ refreshing: false });
    if (pressed) this.say(answer.status === 'fulfilled' ? BusEventReadings.cameIn(had, this.count()) : "Couldn't refresh");
    // You may have asked for older ones meanwhile, further back than this reading goes.
    if (this.events.isShort()) void this.readOlder(this.events.limit());
  }

  // Reads older events, up to limit in all, and twice as many while that isn't enough, as when more
  // than 100 have come in since the last refresh, which are read along with them.
  private async readOlder(limit: number) {
    const { signal } = this.visit;
    try {
      const { reading } = await this.readEvents({ limit });
      if (signal.aborted || !reading) return;
      this.events.addOlder(reading, limit);
      // What was missing as the events were refreshed still is.
      this.change({ problem: reading.problem ?? this.view.problem });
    } catch (error) {
      if (!signal.aborted) this.fail(error);
      return;
    }
    if (this.events.isShort()) await this.readOlder(limit * 2);
  }

  // The main process has answered, without a reading when nothing has changed. It was asked for up
  // to limit events, and those that are new to the page came in at arrivedAt, if it's given.
  private take(update: BusEventsUpdate, limit: number, arrivedAt?: number) {
    if (update.reading) this.events.refresh(update.reading, limit, arrivedAt);
    const reading = update.reading ?? this.view.reading;
    this.change({ reading, readAt: Date.now(), problem: reading?.problem });
  }

  // The events couldn't be read, because of error.
  private fail(error: unknown) {
    const why = error instanceof Error ? error.message : String(error);
    this.change({ problem: `Couldn't read the events: ${why.replace(/\.$/, '')}.` });
  }

  // Says what came of a Refresh, if there's anything to say of it, for a while.
  private say(refreshed?: string) {
    this.change({ refreshed });
    this.timer = setTimeout(() => this.change({ refreshed: undefined }), BusEventReadings.REFRESHED_MS);
  }

  // How many events came in between two readings, in words, when there was one before.
  private static cameIn(before?: number, now = 0) {
    return before === undefined ? undefined : NewEventsWords.of(now - before);
  }

  private static after(ms: number) {
    return new Promise<void>((resolve) => void setTimeout(resolve, ms));
  }

  private change(what: Partial<View>) {
    this.view = { ...this.view, ...what };
    this.changes.notify();
  }
}
