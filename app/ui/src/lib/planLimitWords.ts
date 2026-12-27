// What a usage limit of your Claude plan is called, and when things happen to it, in
// words, for the indicator under the text box, the banner over the chat and Settings'
// Usage tab, which say the same of a limit. The names are Claude Code's own: "5-hour
// limit" for the short window, as its messages and its extension for VS Code call it, and
// "Weekly limit".
export class PlanLimitWords {
  private static readonly MINUTE = 60_000;
  private static readonly DAY = 24 * 60 * PlanLimitWords.MINUTE;

  // What claude names the window of a model's own weekly limit, before the model's name,
  // as in 'seven_day_opus'.
  private static readonly MODEL_WEEK = 'seven_day_';

  // How a day within a week of today is named, as toLocaleDateString takes it: its
  // weekday, short, "Fri", before a clock time, or long, "Friday", in a sentence.
  private static readonly SHORT_WEEKDAY: Intl.DateTimeFormatOptions = { weekday: 'short' };
  private static readonly LONG_WEEKDAY: Intl.DateTimeFormatOptions = { weekday: 'long' };

  // A limit's name, from claude's name for its window: "5-hour limit", "Weekly limit",
  // or for a model's own, "Weekly limit · Opus". Any other reads as claude names it.
  static name(window: string) {
    if (window === 'five_hour') return '5-hour limit';
    if (window === 'seven_day') return 'Weekly limit';
    const model = PlanLimitWords.modelOf(window);
    return model ? `Weekly limit · ${model}` : window;
  }

  // What a sentence calls a limit: "5-hour limit", "weekly limit", "weekly Opus limit".
  static called(window: string) {
    if (window === 'five_hour') return '5-hour limit';
    if (window === 'seven_day') return 'weekly limit';
    const model = PlanLimitWords.modelOf(window);
    return model ? `weekly ${model} limit` : window;
  }

  // When something happens (at, a Date.now() time), such as a limit's reset, as a clock
  // time, after its day when that isn't today (now): "3:45 PM", "Fri 8:00 AM", or a week
  // or more away, "Dec 26 8:00 AM".
  static time(at: number, now: number) {
    const day = PlanLimitWords.dayOf(at, now, PlanLimitWords.SHORT_WEEKDAY);
    return day ? `${day} ${PlanLimitWords.clockOf(at)}` : PlanLimitWords.clockOf(at);
  }

  // When something happens (at), as a sentence says it: "at 3:45 PM" today (now), "on
  // Friday at 8:00 AM" within a week of today, or further away, "on Dec 26 at 8:00 AM".
  static when(at: number, now: number) {
    const day = PlanLimitWords.dayOf(at, now, PlanLimitWords.LONG_WEEKDAY);
    return day ? `on ${day} at ${PlanLimitWords.clockOf(at)}` : `at ${PlanLimitWords.clockOf(at)}`;
  }

  // The day something happens (at), as a sentence names it: "today", "Friday", or a week
  // or more from now, "Dec 26".
  static day(at: number, now: number) {
    return PlanLimitWords.dayOf(at, now, PlanLimitWords.LONG_WEEKDAY) ?? 'today';
  }

  // How long from now until something happens (at), such as a limit's reset, close
  // enough to plan around: "40m", "2h 15m", "1d 22h".
  static timeLeft(at: number, now: number) {
    const minutes = Math.max(1, Math.round((at - now) / PlanLimitWords.MINUTE));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
    const days = Math.floor(hours / 24);
    return hours % 24 ? `${days}d ${hours % 24}h` : `${days}d`;
  }

  // The time of day something happens (at): "3:45 PM".
  private static clockOf(at: number) {
    return new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }

  // The day something happens (at), when it isn't today (now): its weekday, "Fri" or
  // "Friday" (as weekday names it), within a week of today, or further away, its date,
  // "Dec 26". Nothing when it's today.
  private static dayOf(at: number, now: number, weekday: Intl.DateTimeFormatOptions) {
    const date = new Date(at);
    if (date.toDateString() === new Date(now).toDateString()) return undefined;
    if (Math.abs(at - now) < 6 * PlanLimitWords.DAY) return date.toLocaleDateString(undefined, weekday);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  // The model a weekly limit of its own is for, from claude's name for its window, with
  // a capital: "Opus" for 'seven_day_opus'. Undefined for any other window.
  private static modelOf(window: string) {
    if (!window.startsWith(PlanLimitWords.MODEL_WEEK)) return undefined;
    const model = window.slice(PlanLimitWords.MODEL_WEEK.length).replaceAll('_', ' ');
    return model.charAt(0).toUpperCase() + model.slice(1);
  }
}
