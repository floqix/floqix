import { useLayoutEffect, useState } from 'react';
import type { SessionHardwareReading } from '@/lib/bridge';

// What the Performance tab shows of a session, read from the main process while the tab
// shows (see ChatPerformance.main.ts).
export class SessionReadings {
  // How long after each reading it takes the next, in ms. The Performance page reads more
  // than twice as often, but a side panel can stay open for hours, and on Windows a
  // reading takes a third of a second of CPU time, as WMI lists every process.
  private static readonly INTERVAL_MS = 5_000;

  // The latest reading of the session whose ID is tabId, which draws the component again as
  // each comes: undefined until the first has, and null when what the session takes
  // couldn't be measured. It reads while shown says the tab shows, and starts over each
  // time the tab shows again, so figures from before never pass for what's so now.
  static useSessionReading(tabId: number, shown: boolean) {
    const [reading, setReading] = useState<SessionHardwareReading | null>();
    // As the tab shows, before it's painted, so the figures from before don't flash up.
    useLayoutEffect(() => {
      if (!shown) return;
      setReading(undefined);
      return SessionReadings.readEveryInterval(tabId, setReading);
    }, [tabId, shown]);
    return reading;
  }

  // Reads the session now and INTERVAL_MS after each reading, each of which goes to
  // onReading, until the function this gives is called, after which a reading under way is
  // passed over.
  private static readEveryInterval(tabId: number, onReading: (reading: SessionHardwareReading | null) => void) {
    let open = true;
    let timer: number | undefined;
    const read = async () => {
      const reading = await SessionReadings.read(tabId);
      if (!open) return;
      onReading(reading);
      timer = setTimeout(read, SessionReadings.INTERVAL_MS);
    };
    void read();
    return () => {
      open = false;
      clearTimeout(timer);
    };
  }

  // What the session takes now, or null when it couldn't be measured, or the main process
  // started before this page's code was written, so it doesn't know how.
  private static async read(tabId: number) {
    try {
      return await window.performanceMonitor.readSession(tabId);
    } catch {
      return null;
    }
  }
}
