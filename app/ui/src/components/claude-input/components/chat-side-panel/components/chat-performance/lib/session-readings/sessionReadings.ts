import { useLayoutEffect, useState } from 'react';
import { MeasuringReading } from './session-reading/measuringReading';
import type { SessionReading } from './session-reading/sessionReading';
import { SessionReadingLoop } from './sessionReadingLoop';

// What the Performance tab shows of a session, read from the main process while the tab
// shows (see ChatPerformance.main.ts).
export class SessionReadings {
  // The latest reading of the session whose ID is tabId, which draws the component again as
  // each comes: a MeasuringReading until the first has, and an UnmeasuredReading when the
  // session's usage couldn't be measured. It reads while shown says the tab shows, and
  // starts over each time the tab shows again, so figures from before never pass for
  // what's so now.
  static useSessionReading(tabId: number, shown: boolean) {
    const [reading, setReading] = useState<SessionReading>(() => new MeasuringReading());
    // As the tab shows, before it's painted, so the figures from before don't flash up.
    useLayoutEffect(() => {
      if (!shown) return;
      setReading(new MeasuringReading());
      const loop = new SessionReadingLoop(tabId, setReading);
      loop.start();
      return loop.stop;
    }, [tabId, shown]);
    return reading;
  }
}
