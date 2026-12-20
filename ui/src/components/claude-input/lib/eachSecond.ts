import { useEffect, useState } from 'react';

// The time now, read again each second while something on screen counts up, such as how
// long a command has run in the chat's popup of its commands (see CommandsDialog) and on
// its card (see CommandCard).
export class EachSecond {
  // The time now (a Date.now() time), read again each second while on is set, which
  // draws the component that calls it again each time.
  static useEachSecond(on: boolean) {
    const [, setTick] = useState(0);
    useEffect(() => {
      if (!on) return undefined;
      const timer = setInterval(() => setTick((tick) => tick + 1), 1000);
      return () => clearInterval(timer);
    }, [on]);
    return Date.now();
  }
}
