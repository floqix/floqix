import { BusEventOrder } from '@/components/performance-monitor/lib/busEventOrder';
import type { BusEventListing, BusEventsReading } from '@/lib/bridge';
import { SampleTurns } from '../sample-turns/sampleTurns';

// The event bus of a demo's host, all of it made up: the events that it has received as the demo
// starts, and those that come in as you press Refresh. Each event has its time, and a reading has
// only those whose time has come.
export class DemoEventBus {
  // How many seconds before each Refresh, from the first on, a session there starts a turn: the first
  // finds all of one, the second only the start of another, whose end the next finds.
  private static readonly TURNS_BEFORE_S = [6, 1];

  private readonly turns: SampleTurns;
  private events: BusEventListing[];
  // How many seconds before each Refresh still to come a turn starts.
  private upcoming: number[];

  // A bus that has received events, those of turns. Where no one works there any more (quiet), no
  // others come in.
  constructor(turns = new SampleTurns(), events: BusEventListing[] = [], quiet = false) {
    this.turns = turns;
    this.events = events;
    this.upcoming = quiet ? [] : DemoEventBus.TURNS_BEFORE_S;
  }

  // What a session there did by a time (now, a Date.now() time), when a Refresh looks.
  refresh(now: number) {
    const [before, ...later] = this.upcoming;
    this.upcoming = later;
    if (before !== undefined) this.events = [...this.events, ...this.turns.live(now - before * 1_000)];
  }

  // The newest events at a time (now), up to limit of them, and why some may be missing, if they may.
  reading(now: number, limit: number, problem?: string): BusEventsReading {
    const received = this.events.filter(({ receivedAt }) => receivedAt <= now).toSorted(BusEventOrder.compare);
    return { events: received.slice(0, limit), count: received.length, onBus: 0, problem, revision: [received.length, problem].join(' ') };
  }
}
