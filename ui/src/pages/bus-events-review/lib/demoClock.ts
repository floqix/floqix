import { useEffect, useState } from 'react';

// The time now (a Date.now() time), for a component that draws what goes on until now.
export class DemoClock {
  // How often it moves on, in ms: as often as the Performance page reads its figures.
  private static readonly EVERY = 2_000;

  // The time now, which moves on every two seconds, and at once when what the component draws has
  // changed (changedAt, what stands for that), so nothing in it is later than now.
  static useNow(changedAt: number) {
    const [, setTick] = useState(0);
    useEffect(() => {
      const interval = setInterval(() => setTick(Date.now()), DemoClock.EVERY);
      return () => clearInterval(interval);
    }, [changedAt]);
    return Date.now();
  }
}
