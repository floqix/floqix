// Adapted from the reference design's terse and compact time formats, for the age of a
// session's last message in its sidebar; see THIRD_PARTY_NOTICES.md. Modified from the
// original: taking a Date.now() time, and keeping itself up to date as the time passes.

import { useEffect, useState } from 'react';

// How long ago something was, its age, as briefly as a sidebar row has room for, and in
// words, kept up to date as the time passes (see MessageAge and SessionSummary).
export class TimeAgo {
  private static readonly MINUTE = 60_000;
  private static readonly HOUR = 60 * TimeAgo.MINUTE;
  private static readonly DAY = 24 * TimeAgo.HOUR;

  // How long since at (a Date.now() time), in ms, for the component that calls it, which
  // draws again as the age reaches its next whole minute, hour or day, so what it shows
  // moves on by itself.
  static useAge(at: number) {
    const [now, setNow] = useState(() => Date.now());
    const age = Math.max(0, now - at);

    // A new time starts the count again from now.
    useEffect(() => setNow(Date.now()), [at]);

    useEffect(() => {
      const timer = setTimeout(() => setNow(Date.now()), TimeAgo.untilChange(age));
      return () => clearTimeout(timer);
    }, [age]);

    return age;
  }

  // How long ago something was, as briefly as a sidebar row has room for: "now" for the
  // first minute, then "12m", "3h", "2d".
  static terse(age: number) {
    if (age < TimeAgo.MINUTE) return 'now';
    if (age < TimeAgo.HOUR) return `${Math.floor(age / TimeAgo.MINUTE)}m`;
    if (age < TimeAgo.DAY) return `${Math.floor(age / TimeAgo.HOUR)}h`;
    return `${Math.floor(age / TimeAgo.DAY)}d`;
  }

  // The same in words, for a tooltip: "just now", "12m ago", "3h ago", "2d ago".
  static inWords(age: number) {
    return age < TimeAgo.MINUTE ? 'just now' : `${TimeAgo.terse(age)} ago`;
  }

  // How long until what it shows next changes: at the next whole minute, hour or day of the
  // age, a moment after it so the label has moved on.
  private static untilChange(age: number) {
    const step = age < TimeAgo.HOUR ? TimeAgo.MINUTE : age < TimeAgo.DAY ? TimeAgo.HOUR : TimeAgo.DAY;
    return step - (age % step) + 50;
  }
}
