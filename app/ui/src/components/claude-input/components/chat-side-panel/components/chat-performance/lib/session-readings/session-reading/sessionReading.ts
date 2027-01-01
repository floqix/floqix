import type { SessionResourceUsage } from '@/lib/bridge';

// Where the Performance tab has got to with a session's usage (see SessionReadings): a
// reading on its way (MeasuringReading), one that couldn't be made (UnmeasuredReading), or
// the usage read (MeasuredReading), each saying what the tab shows of it.
export abstract class SessionReading {
  // The session's usage, once read.
  readonly usage?: SessionResourceUsage;

  // Why there's nothing to show, when the reading couldn't be made.
  readonly unmeasured?: string;

  // What the line under the tab's title says.
  abstract processesLine(): string;
}
