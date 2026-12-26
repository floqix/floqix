import { useEffect, useState } from 'react';
import { AgeWords } from './ageWords';

// How long ago something was, its age, for a component that shows it in AgeWords' words,
// kept up to date as the time passes (see MessageAge and SessionSummary).
export class TimeAgo {
  // How long since at (a Date.now() time), in ms, for the component that calls it, which
  // draws again as the age reaches its next whole minute, hour or day, so what it shows
  // moves on by itself.
  static useAge(at: number) {
    const [now, setNow] = useState(() => Date.now());
    const age = Math.max(0, now - at);

    // A new time starts the count again from now.
    useEffect(() => setNow(Date.now()), [at]);

    useEffect(() => {
      // A moment after the words change, so the label has moved on.
      const timer = setTimeout(() => setNow(Date.now()), AgeWords.untilChange(age) + 50);
      return () => clearTimeout(timer);
    }, [age]);

    return age;
  }
}
