import { useEffect, useState } from 'react';

// The time now, read again each minute, for what counts down by the minute, such as how
// long until each limit on the Usage tab resets (see UsageTab).
export class EachMinute {
  private static readonly MINUTE = 60_000;

  // The time now (a Date.now() time), read again each minute, which draws the component
  // that calls it again each time.
  static useEachMinute() {
    const [, setNow] = useState(0);
    useEffect(() => {
      const timer = setInterval(() => setNow(Date.now()), EachMinute.MINUTE);
      return () => clearInterval(timer);
    }, []);
    return Date.now();
  }
}
