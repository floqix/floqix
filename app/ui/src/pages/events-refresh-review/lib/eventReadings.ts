import { useMemo } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { DemoBus } from './demoBus';
import type { DemoReading } from './interfaces/DemoReading';
import type { ListedEvent } from './interfaces/ListedEvent';
import { NewEventsWords } from './newEventsWords';

// What a demo's page has of its event buses: every event as of the last read, those of them that its
// table lists, and how that read went. refreshing is set while a Refresh is under way, and
// refreshed says for a few seconds what it came to.
type View = {
  events: ListedEvent[];
  listed: ListedEvent[];
  readAt?: number;
  live: boolean;
  missing?: string;
  revision?: string;
  refreshing: boolean;
  refreshed?: string;
};

// The events that a demo's table lists, read from its event buses every second while its Events tab
// is open, as the app reads them (see BusEventReadings, in the Performance page's lib/), the newest
// 100 at first, and 100 more each time you ask. On top of what the app keeps, it knows when it last
// read them and when each came in, and can read them at once (refresh).
export class EventReadings {
  // How long after each answer it asks again, in ms.
  private static readonly INTERVAL_MS = 1_000;

  // How long a Refresh shows that it's under way at the least, and what it came to, in ms.
  private static readonly REFRESHING_MS = 600;
  private static readonly REFRESHED_MS = 5_000;

  // How many events the table lists at first, and how many more each time you ask.
  static readonly STEP = 100;

  private readonly bus: DemoBus;
  private readonly changes = new ChangeNotifier();
  // When the row of each event lights up (see ListedEvent), by the event's ID.
  private readonly litAt = new Map<string, number>();
  private wanted = EventReadings.STEP;
  private view: View = { events: [], listed: [], live: true, refreshing: false };

  // The events of bus, none until they're read, or where reading has begun to fail before the demo
  // starts, those of the last time it worked.
  constructor(bus: DemoBus) {
    this.bus = bus;
    const since = bus.failingSince();
    if (since > 0) {
      this.take(bus.readingAt(since), since, 0);
      this.fail(DemoBus.FAILURE);
    }
  }

  // Those of bus, for the component that calls it, which is drawn again after each read.
  static useEventReadings(bus: DemoBus) {
    const readings = useMemo(() => new EventReadings(bus), [bus]);
    ChangeNotifier.useChanges(readings.changes);
    return readings;
  }

  // The events that the table lists. It's the same array until one of them changes or another comes.
  listed() {
    return this.view.listed;
  }

  // How many events there are in all, how many of them are still on a bus, and how many the table
  // doesn't list, which are older than those it does.
  count() {
    return this.view.events.length;
  }

  onBus() {
    return this.view.events.filter(({ onBus }) => onBus).length;
  }

  older() {
    return this.count() - this.view.listed.length;
  }

  // When the last read that worked was, a Date.now() time, or undefined until one has.
  readAt() {
    return this.view.readAt;
  }

  // Whether the last read worked, so the table is at most a second or so behind.
  live() {
    return this.view.live;
  }

  // When the newest event was received, or undefined while there is none.
  newestAt() {
    const { events } = this.view;
    return events.length > 0 ? Math.max(...events.map(({ receivedAt }) => receivedAt)) : undefined;
  }

  // Why some events may be missing, in a sentence, or undefined when none are.
  missing() {
    return this.view.missing;
  }

  refreshing() {
    return this.view.refreshing;
  }

  // What the last Refresh came to, for a few seconds after it.
  refreshed() {
    return this.view.refreshed;
  }

  // Lists 100 more, or as many as there are.
  showOlder() {
    this.wanted = this.view.listed.length + EventReadings.STEP;
    this.change({ listed: this.view.events.slice(0, this.wanted) });
  }

  // Reads the events now, and again a second after each answer, until the function this gives is
  // called, as the tab closes. The rows that come in light up, but for those of the first read, which
  // were there as you opened the tab, those that had lit up before it closed among them.
  readWhileOpen() {
    const open = { isOpen: true };
    this.litAt.clear();
    this.change({ revision: undefined });
    void (async () => {
      await this.read(false);
      while (open.isOpen) {
        await DemoBus.after(EventReadings.INTERVAL_MS);
        if (open.isOpen) await this.read(true);
      }
    })();
    return () => {
      open.isOpen = false;
    };
  }

  // Tries each host that's offline again, reads the events at once, and says what came of it.
  readonly refresh = async () => {
    if (this.view.refreshing) return;
    const had = this.count();
    this.change({ refreshing: true, refreshed: undefined });
    await Promise.all([this.bus.reconnect(), DemoBus.after(EventReadings.REFRESHING_MS)]);
    await this.read(true);
    const refreshed = this.view.live ? NewEventsWords.of(this.count() - had) : "Couldn't refresh";
    this.change({ refreshing: false, refreshed });
    await DemoBus.after(EventReadings.REFRESHED_MS);
    if (!this.view.refreshing) this.change({ refreshed: undefined });
  };

  // Tries each host that's offline again, and reads the events once it's back.
  readonly reconnect = async () => {
    await this.bus.reconnect();
    await this.read(true);
  };

  // Whether the app can't reach a host.
  hasOfflineHost() {
    return this.bus.hasOfflineHost();
  }

  // Reads the events. The rows of those that are new light up, or don't (lights).
  private async read(lights: boolean) {
    try {
      const reading = await this.bus.read();
      const now = Date.now();
      this.take(reading, now, lights ? now : 0);
    } catch (error) {
      this.fail(error instanceof Error ? error.message : String(error));
    }
  }

  // The last read failed (why), so the table keeps what the one before found.
  private fail(why: string) {
    this.change({ live: false, missing: `Couldn't read the events: ${why}. Floqix tries again every second.` });
  }

  // Takes in what a read at a time (readAt) found. New rows light up at litAt.
  private take({ events, missing, revision }: DemoReading, readAt: number, litAt: number) {
    if (revision === this.view.revision) return this.change({ readAt, live: true, missing });
    for (const { id } of events) if (!this.litAt.has(id)) this.litAt.set(id, litAt);
    const all = events.map((event) => ({ ...event, litAt: this.litAt.get(event.id) ?? 0 }));
    // New events don't push out the oldest that the table lists.
    const oldest = this.view.listed.at(-1)?.id;
    this.wanted = Math.max(this.wanted, all.findIndex(({ id }) => id === oldest) + 1);
    this.change({ events: all, listed: all.slice(0, this.wanted), readAt, live: true, missing, revision });
  }

  private change(what: Partial<View>) {
    this.view = { ...this.view, ...what };
    this.changes.notify();
  }
}
