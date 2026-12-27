// Adapted from the reference design's usage-limit indicator; see THIRD_PARTY_NOTICES.md.
// Modified from the original: reading the limits from claude's own reports (see
// UsageLimits in src/components/claude-input/lib/tab-claude-manager/tab-claude/usageLimits.main.ts),
// showing only while Claude Code warns of one, naming it, and leaving out the second slot
// it keeps for agents that report two windows.
//
// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import type { PlanLimit, PlanUsage } from '../../../../../../../lib/bridge.ts';
import { PlanLimitWords } from '../../../../../../../lib/planLimitWords.ts';
import type { LimitStatePressure } from './LimitStatePressure.ts';

// What the indicator says (see UsageWarning.of).
type IndicatorWords = { shown: boolean; state: PlanLimit['state']; label: string; detail: string; resets?: string };

// What the usage-limit indicator under the text box (see UsageLimitIndicator) says of
// your plan's limits (see AccountUsage).
export class UsageWarning {
  // How pressing each state a limit can be in is, so the indicator speaks of the most
  // pressing: reached, then reached with usage credits paying, then near.
  private static readonly PRESSING: LimitStatePressure = { reached: 3, credits: 2, nearing: 1, normal: 0 };

  // What the indicator says while Claude Code warns of no limit: nothing, as it doesn't
  // show.
  private static readonly NONE: IndicatorWords = { shown: false, state: 'normal', label: '', detail: '' };

  // What the indicator says of a reading (usage) at a time (now, a Date.now() time), from
  // the limit Claude Code warns of that hasn't reset yet, the most pressing when it warns
  // of more than one: whether it shows (shown), only while there's such a limit; its
  // state; its heading (label), such as "Approaching your weekly limit"; its detail, such
  // as "84% used · resets in 1d 22h"; and how long until the limit resets (resets), when
  // claude said when it does.
  static of(now: number, usage?: PlanUsage): IndicatorWords {
    const limit = UsageWarning.warnedOf(now, usage);
    if (!limit) return UsageWarning.NONE;
    const resets = limit.resetsAt ? PlanLimitWords.timeLeft(limit.resetsAt, now) : undefined;
    const label = UsageWarning.labelOf(limit);
    const used = limit.state === 'credits' ? `${PlanLimitWords.name(limit.window)} reached` : `${UsageWarning.percentOf(limit)}% used`;
    return { shown: true, state: limit.state, label, detail: resets ? `${used} · resets in ${resets}` : used, resets };
  }

  // Of a reading's limits that haven't reset by now, the one Claude Code warns of that's
  // most pressing, and of two as pressing, the one that resets later.
  private static warnedOf(now: number, usage?: PlanUsage) {
    const warned = (usage?.limits ?? []).filter((limit) => limit.state !== 'normal' && !(limit.resetsAt && limit.resetsAt <= now));
    if (warned.length === 0) return undefined;
    return warned.reduce((most, limit) => (UsageWarning.morePressing(limit, most) ? limit : most));
  }

  private static morePressing(limit: PlanLimit, than: PlanLimit) {
    const pressing = UsageWarning.PRESSING[limit.state] - UsageWarning.PRESSING[than.state];
    return pressing > 0 || (pressing === 0 && (limit.resetsAt ?? 0) > (than.resetsAt ?? 0));
  }

  // The indicator's heading for a limit: that it's near, that it's reached, or that usage
  // credits pay for what's used past it.
  private static labelOf(limit: PlanLimit) {
    if (limit.state === 'reached') return `${PlanLimitWords.name(limit.window)} reached`;
    if (limit.state === 'credits') return 'Using usage credits';
    return `Approaching your ${PlanLimitWords.called(limit.window)}`;
  }

  // How much of a limit is used, in whole percent: 100% only once it's reached, so just
  // short of it reads 99%, never "approaching" and 100%.
  private static percentOf(limit: PlanLimit) {
    return limit.state === 'reached' ? 100 : Math.min(99, Math.round(limit.percent));
  }
}
