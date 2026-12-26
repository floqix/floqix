import type { PlanLimit, PlanUsage } from '../../../../../lib/bridge.ts';
import { PlanLimitWords } from '../../../../../lib/planLimitWords.ts';
import { LimitWindows } from './limitWindows.ts';

// How the use of your plan is going, in a sentence, for the top of the Usage tab, as
// claude.ai's usage page opens with one: that a limit is reached, and when it resets, or
// else how the week is going at its pace so far.
export class UsageOutlook {
  // How much of the week passes before its pace says enough to go by, from 0 to 1: until
  // then, the sentence only says how much is used.
  private static readonly SETTLED = 0.1;

  // The sentence for a reading (usage) at a time (now, a Date.now() time), of its limits
  // that haven't reset since: "You've hit your 5-hour limit. It resets at 3:45 PM.",
  // "Fresh week. 4% of your weekly limit used.", "Heads up. At this pace, you'll reach
  // your weekly limit before Friday's reset." or "On track. You should reach Friday's
  // reset with room to spare." Undefined with no limit reached and no weekly limit to go
  // by.
  static of(usage: PlanUsage, now: number) {
    const limits = usage.limits.filter((limit) => !(limit.resetsAt && limit.resetsAt <= now));
    const reached = limits.find((limit) => limit.state === 'reached' || limit.state === 'credits');
    if (reached) return UsageOutlook.reachedOf(reached, now);
    const week = limits.find((limit) => limit.window === 'seven_day');
    const passed = week ? LimitWindows.passed(week, now) : undefined;
    if (!week || !week.resetsAt || passed === undefined) return undefined;
    if (passed < UsageOutlook.SETTLED) return `Fresh week. ${Math.round(week.percent)}% of your weekly limit used.`;
    const day = PlanLimitWords.day(week.resetsAt, now);
    if (week.percent > passed * 100) return `Heads up. At this pace, you'll reach your weekly limit before ${day}'s reset.`;
    return `On track. You should reach ${day}'s reset with room to spare.`;
  }

  // What the sentence says of a limit that's reached (limit): when it resets, or that
  // usage credits pay for what you use until then.
  private static reachedOf(limit: PlanLimit, now: number) {
    const hit = `You've hit your ${PlanLimitWords.called(limit.window)}.`;
    if (!limit.resetsAt) return hit;
    const when = PlanLimitWords.when(limit.resetsAt, now);
    if (limit.state === 'credits') return `${hit} Usage credits pay for what you use until it resets ${when}.`;
    return `${hit} It resets ${when}.`;
  }
}
