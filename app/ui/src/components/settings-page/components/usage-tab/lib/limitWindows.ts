import type { PlanLimit } from '../../../../../lib/bridge.ts';

// How long the windows of your plan's limits last, and how much of a limit's window has
// passed, for the ticks on the Usage tab's bars (see LimitRow) and how the week is going
// (see UsageOutlook).
export class LimitWindows {
  private static readonly HOUR = 3_600_000;

  // What claude names the window of a model's own weekly limit, before the model's name,
  // as in 'seven_day_opus'.
  private static readonly MODEL_WEEK = 'seven_day_';

  // How long a window claude names lasts, in ms: five hours, or a week, for the weekly
  // limit and a model's own. Undefined for one it doesn't know.
  static lengthOf(window: string) {
    if (window === 'five_hour') return 5 * LimitWindows.HOUR;
    if (window === 'seven_day' || window.startsWith(LimitWindows.MODEL_WEEK)) return 7 * 24 * LimitWindows.HOUR;
    return undefined;
  }

  // How much of a limit's window has passed by now (a Date.now() time), from 0 to 1, when
  // claude said when the limit resets and its window's length is known.
  static passed(limit: PlanLimit, now: number) {
    const length = LimitWindows.lengthOf(limit.window);
    if (!limit.resetsAt || !length) return undefined;
    return Math.min(1, Math.max(0, 1 - (limit.resetsAt - now) / length));
  }
}
