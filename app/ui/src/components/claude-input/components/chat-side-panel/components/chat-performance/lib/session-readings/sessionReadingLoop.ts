import { MeasuredReading } from './session-reading/measuredReading';
import type { SessionReading } from './session-reading/sessionReading';
import { UnmeasuredReading } from './session-reading/unmeasuredReading';

// Reads a session's usage from the main process now and INTERVAL_MS after each reading,
// handing each to onReading, until it's stopped, after which a reading under way is
// passed over.
export class SessionReadingLoop {
  // How long after each reading it takes the next, in ms. The Performance page reads more
  // than twice as often, but a side panel can stay open for hours, and on Windows a
  // reading takes a third of a second of CPU time, as WMI lists every process.
  private static readonly INTERVAL_MS = 5_000;

  private readonly tabId: number;
  private readonly onReading: (reading: SessionReading) => void;
  private open = true;
  // The wait for the next reading, while there is one.
  private timer?: number;

  constructor(tabId: number, onReading: (reading: SessionReading) => void) {
    this.tabId = tabId;
    this.onReading = onReading;
  }

  // Reads the session now, and again after each reading until stop is called.
  start() {
    void this.read();
  }

  // Stops reading.
  readonly stop = () => {
    this.open = false;
    clearTimeout(this.timer);
  };

  private readonly read = async () => {
    const reading = await SessionReadingLoop.readOnce(this.tabId);
    if (!this.open) return;
    this.onReading(reading);
    this.timer = setTimeout(this.read, SessionReadingLoop.INTERVAL_MS);
  };

  // The session's usage now, or an UnmeasuredReading when it couldn't be measured, or the
  // main process started before this page's code was written, so it doesn't know how.
  private static async readOnce(tabId: number) {
    try {
      const { usage } = await window.performanceMonitor.readSession(tabId);
      return usage ? new MeasuredReading(usage) : new UnmeasuredReading();
    } catch {
      return new UnmeasuredReading();
    }
  }
}
