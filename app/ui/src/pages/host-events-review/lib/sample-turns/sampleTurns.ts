import type { BusEventListing } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import type { TurnCourse } from '../interfaces/TurnCourse';
import { SampleSessions } from './sampleSessions';
import { SampleTurn } from './sampleTurn';

// The made-up turns of the sessions on a demo's host, one after another, and the events that each
// gives the host's event bus.
export class SampleTurns {
  // How many minutes lie between the start of each past turn and the next one's, from the last back,
  // over and over: a day's work, then a night.
  private static readonly GAPS = [4.2, 7.4, 1.5, 16.7, 11.5, 3.4, 7.3, 36.4, 9.5, 6.6, 16.7, 12.6, 42.6, 13.7, 13.6, 33.2, 14.4, 16.7, 27.5, 716.7];

  // How many seconds a turn takes that starts as you look, so that its last event comes a little
  // after the others.
  private static readonly LIVE_SECONDS = 4.5;

  private readonly ids = new IdSource();
  // How many turns there have been.
  private count = 0;

  // The events of so many turns, the last of which began a few minutes before a time (until, a
  // Date.now() time).
  past(until: number, turns: number): BusEventListing[] {
    const gaps = Array.from({ length: turns }, (_, turn) => SampleTurns.GAPS[turn % SampleTurns.GAPS.length] * 60_000);
    const starts = gaps.map((_, turn) => until - gaps.slice(0, turn + 1).reduce((sum, gap) => sum + gap, 0));
    return starts.toReversed().flatMap((at, index) => this.next({ seconds: 20 + ((index * 37) % 140), asks: index % 3 === 0 }).events(at, this.ids));
  }

  // The events of a turn in each of so many sessions, in which claude exits before it's done, one
  // right after another, from a time on (at).
  cutOff(at: number, sessions: number): BusEventListing[] {
    const turns = Array.from({ length: sessions }, (_, index) => ({ seconds: 30 + index * 24, exitsAt: at + index * 340 }));
    return turns.flatMap(({ seconds, exitsAt }) => this.next({ seconds, exits: true }).events(exitsAt - seconds * 1_000, this.ids));
  }

  // The events of a turn that starts at a time (at) as you look.
  live(at: number) {
    return this.next({ seconds: SampleTurns.LIVE_SECONDS }).events(at, this.ids);
  }

  // The next turn, in the next session, which goes as course says.
  private next(course: TurnCourse) {
    const session = SampleSessions.ALL[this.count % SampleSessions.ALL.length];
    const input = Math.floor(this.count / SampleSessions.ALL.length) + 1;
    this.count += 1;
    return new SampleTurn(session, session.messages[(input - 1) % session.messages.length], input, course);
  }
}
