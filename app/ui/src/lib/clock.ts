import { useEffect, useState } from 'react';

// The time now, for what on screen counts as it passes, such as how long Claude has worked
// on a reply (see ThinkingRow), or how long until each limit of your plan resets (see
// UsageTab).
export class Clock {
  static readonly SECOND = 1000;
  static readonly MINUTE = 60 * 1000;

  // The time now (a Date.now() time), read again every so many milliseconds (every) while on
  // is set, which draws the component that calls it again each time. While its tab is hidden,
  // React stops the count, so it catches up as soon as the tab is shown again rather than a
  // second or a minute later.
  static useNow(every: number, on = true) {
    const [, setNow] = useState(0);
    useEffect(() => {
      if (!on) return undefined;
      const read = () => setNow(Date.now());
      read();
      const timer = setInterval(read, every);
      return () => clearInterval(timer);
    }, [every, on]);
    return Date.now();
  }
}
