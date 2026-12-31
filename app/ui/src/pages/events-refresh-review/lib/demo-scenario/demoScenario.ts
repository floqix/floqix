import type { BusEventListing } from '@/lib/bridge';
import type { OfflineHost } from '../interfaces/OfflineHost';
import type { SampleTurns } from '../sample-turns/sampleTurns';

// What the event buses of a demo do: nothing until you send a message (QuietScenario), as every demo
// starts out; events all the time (BusyScenario); or nothing yet, ever (NoEventsScenario). In
// two, the app can't read all of them: an SSH host is offline (OfflineHostScenario), or reading
// fails altogether (FailingScenario). DemoScenarios has one of each.
export abstract class DemoScenario {
  // What it's called, over the demos.
  abstract readonly label: string;

  // Whether sessions work by themselves, so that events come without you sending a message.
  readonly busy: boolean = false;

  // How long before the demo starts the page last read the events, in ms, where every read has
  // failed since, or 0 where reading works.
  readonly failingForMs: number = 0;

  // The events that the app can see as the demo starts (now, a Date.now() time).
  events(turns: SampleTurns, now: number): BusEventListing[] {
    return turns.past(now);
  }

  // The hosts that the app can't reach by then.
  offlineHosts(_turns: SampleTurns, _now: number): OfflineHost[] {
    return [];
  }
}
