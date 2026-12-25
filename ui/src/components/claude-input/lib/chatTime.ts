// Adapted from the reference design's message timestamp format; see
// THIRD_PARTY_NOTICES.md. Modified from the original: taking a Date.now() time.

// A time as the chat writes it, such as when a message was sent or a reply came.
export class ChatTime {
  private static readonly TIME = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  private static readonly DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  private static readonly DATE_AND_TIME = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  private static readonly DAY = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  private static readonly DAY_AND_YEAR = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  private static readonly DAY_MS = 86_400_000;

  // A time (time, a Date.now() time), such as when a message was sent or a reply came,
  // as the chat shows it: "22:31" today, "Yesterday · 22:31", or the date alone before
  // that, in the system's way of writing them, on a 24-hour clock. Empty for a time that
  // isn't one.
  static format(time: number) {
    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return '';
    const daysAgo = ChatTime.daysBetween(time, Date.now());
    if (daysAgo === 0) return ChatTime.TIME.format(date);
    if (daysAgo === 1) return `Yesterday · ${ChatTime.TIME.format(date)}`;
    return ChatTime.DATE.format(date);
  }

  // The time alone (time, a Date.now() time), "22:31", for what's under its day's heading
  // (see day).
  static timeOfDay(time: number) {
    return ChatTime.TIME.format(time);
  }

  // The day a time is in (time, a Date.now() time), as a heading over what came that day:
  // "Today", "Yesterday", or the date, "Monday, December 21", with its year once that's
  // over.
  static day(time: number) {
    const now = Date.now();
    const daysAgo = ChatTime.daysBetween(time, now);
    if (daysAgo === 0) return 'Today';
    if (daysAgo === 1) return 'Yesterday';
    const thisYear = new Date(time).getFullYear() === new Date(now).getFullYear();
    return (thisYear ? ChatTime.DAY : ChatTime.DAY_AND_YEAR).format(time);
  }

  // A time (time) beside an earlier one (earlier), whose day is known, both Date.now()
  // times: "22:31" when it's on the same day, or else with its date, "Dec 24, 22:31".
  static after(earlier: number, time: number) {
    const sameDay = ChatTime.daysBetween(earlier, time) === 0;
    return (sameDay ? ChatTime.TIME : ChatTime.DATE_AND_TIME).format(time);
  }

  // How many days after the day of one time (from) that of another is (to), both
  // Date.now() times, by the calendar rather than by the hours between them.
  private static daysBetween(from: number, to: number) {
    const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);
    return Math.round((midnight(to) - midnight(from)) / ChatTime.DAY_MS);
  }
}
