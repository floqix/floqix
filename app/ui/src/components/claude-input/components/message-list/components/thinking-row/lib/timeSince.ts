import { useEffect, useState } from 'react';

// How long it's been since something started, counting up each second while it's on
// screen, such as Claude's work on a reply in the thinking row (see ThinkingRow).
export class TimeSince {
  // How long it's been since startedAt (a Date.now() time), in ms, read again each
  // second, which draws the component that calls it again each time. While its tab is
  // hidden, React stops the count and the time stands still, so it catches up as soon as
  // the tab is shown again rather than a second later.
  static useTimeSince(startedAt: number) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
      setNow(Date.now());
      const timer = setInterval(() => setNow(Date.now()), 1000);
      return () => clearInterval(timer);
    }, []);
    return now - startedAt;
  }
}
