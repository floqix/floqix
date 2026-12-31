import type { BusEventListing } from '@/lib/bridge';
import type { IdSource } from '@/lib/idSource';
import { SampleSessions } from './sampleSessions';
import { SampleTurn } from './sampleTurn';

// The made-up turns of the demos' sessions, one after another: those of the last two days, those that
// a host had while it was offline, and those that come while you try a demo.
export class SampleTurns {
  // How many minutes before the demo starts each of the past ones began. The last ended a few minutes
  // ago, so a demo starts from a table that's quiet.
  private static readonly PAST = [
    4.2, 11.6, 13.1, 29.8, 41.3, 44.7, 52, 88.4, 97.9, 104.5, 121.2, 133.8, 176.4, 190.1, 203.7, 236.9, 251.3, 268, 295.5, 1012.2, 1024.6, 1051.9, 1078.3, 1103.4, 1166, 1190.7,
    1203.1, 1249.8,
  ];

  // How many seconds a turn takes that starts while you look, so its last event comes a little after
  // the others.
  private static readonly LIVE_SECONDS = 4.5;

  private readonly ids: IdSource;
  // How many turns there have been.
  private count = 0;

  // The turns of one demo, whose events take their IDs from ids.
  constructor(ids: IdSource) {
    this.ids = ids;
  }

  // The events of the last two days, as a demo starts (now, a Date.now() time).
  past(now: number) {
    return SampleTurns.PAST.toReversed().flatMap((minutes, index) => this.next(20 + ((index * 37) % 140), index % 3 === 0).events(now - minutes * 60_000, this.ids));
  }

  // The events of turns that began so many minutes before now.
  at(now: number, minutes: number[]): BusEventListing[] {
    return minutes.flatMap((each) => this.next(35, false).events(now - each * 60_000, this.ids));
  }

  // The events of a turn that starts at a time (at, a Date.now() time) while you look.
  live(at: number) {
    return this.next(SampleTurns.LIVE_SECONDS, false).events(at, this.ids);
  }

  // The next turn, in the next session.
  private next(seconds: number, asks: boolean) {
    const session = SampleSessions.ALL[this.count % SampleSessions.ALL.length];
    const input = Math.floor(this.count / SampleSessions.ALL.length) + 1;
    this.count += 1;
    return new SampleTurn(session, session.messages[(input - 1) % session.messages.length], input, seconds, asks);
  }
}
