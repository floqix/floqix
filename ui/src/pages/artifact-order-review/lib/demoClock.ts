// The time in the review's demos, which stays the same whenever the review is opened, so
// that what they show as made today always is, and how they write a time.
export class DemoClock {
  private static readonly TODAY = new Date(2026, 11, 24);
  private static readonly DAY_MS = 86_400_000;
  private static readonly TIME = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  private static readonly DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
  private static readonly HEADING = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  // The time at hour and minute, daysAgo days before the demos' today.
  static at(daysAgo: number, hour: number, minute: number) {
    const { TODAY } = DemoClock;
    return new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - daysAgo, hour, minute).getTime();
  }

  // The time alone, as under a day's heading: "14:32".
  static time(at: number) {
    return DemoClock.TIME.format(at);
  }

  // The time, with its day unless that's today: "14:32", "Yesterday · 14:32" or
  // "Dec 21 · 14:32".
  static dayAndTime(at: number) {
    const daysAgo = DemoClock.daysAgo(at);
    if (daysAgo === 0) return DemoClock.time(at);
    return `${daysAgo === 1 ? 'Yesterday' : DemoClock.DATE.format(at)} · ${DemoClock.time(at)}`;
  }

  // The heading of the day a time is in: "Today", "Yesterday" or "Monday, December 21".
  static heading(at: number) {
    const daysAgo = DemoClock.daysAgo(at);
    if (daysAgo === 0) return 'Today';
    return daysAgo === 1 ? 'Yesterday' : DemoClock.HEADING.format(at);
  }

  private static daysAgo(at: number) {
    const midnight = new Date(at).setHours(0, 0, 0, 0);
    return Math.round((DemoClock.TODAY.getTime() - midnight) / DemoClock.DAY_MS);
  }
}
