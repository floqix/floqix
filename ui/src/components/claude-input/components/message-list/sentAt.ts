// Adapted from the reference design's message timestamp format; see
// THIRD_PARTY_NOTICES.md. Modified from the original: taking a Date.now() time.

// When a message was sent or a reply came, as the chat writes it.
export class SentAt {
  private static readonly TIME = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  private static readonly DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  private static readonly DAY_MS = 86_400_000;

  // When a message was sent or a reply came (time, a Date.now() time), as the chat shows
  // it: "22:31" today, "Yesterday · 22:31", or the date alone before that, in the
  // system's way of writing them, on a 24-hour clock. Empty for a time that isn't one.
  static format(time: number) {
    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return '';
    const midnight = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
    const daysAgo = Math.round((midnight(new Date()) - midnight(date)) / SentAt.DAY_MS);
    if (daysAgo === 0) return SentAt.TIME.format(date);
    if (daysAgo === 1) return `Yesterday · ${SentAt.TIME.format(date)}`;
    return SentAt.DATE.format(date);
  }
}
