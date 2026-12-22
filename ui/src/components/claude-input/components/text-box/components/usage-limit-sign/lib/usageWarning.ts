// Adapted from the reference design's usage-limit sign; see THIRD_PARTY_NOTICES.md.
// Modified from the original: reading the limit from claude's own reports (see
// UsageLimits in src/components/claude-input/lib/tab-claude/usageLimits.main.ts), and
// leaving out the second slot it keeps for agents that report two windows.
//
// The types come by their path rather than through @/, so the tests beside this file,
// which Node runs, can check them too.
import { useEffect, useState } from 'react';
import type { UsageLimit } from '../../../../../../../lib/bridge.ts';

// What the usage-limit sign under the text box says (see UsageLimitSign) of the account's
// nearest usage limit (see AccountUsage), and when it goes.
export class UsageWarning {
  // The sign shows once the account's nearest usage limit is this full, in percent.
  private static readonly WARN_AT = 82;

  // How much of each of the account's windows is used, in words.
  private static readonly USED = {
    session: (percent: number) => `Session usage limit ${percent}% used.`,
    weekly: (percent: number) => `Weekly usage limit ${percent}% used.`,
    unknown: (percent: number) => `Usage limit ${percent}% used.`,
  };

  // What the sign says of a reading (limit) at a time (now, a Date.now() time): whether
  // it shows (shown), from 82% used until the limit resets; whether the limit is reached
  // (full); its heading (label), such as "Approaching weekly limit"; its detail, such as
  // "Weekly usage limit 91% used. Resets in 4d."; and how long until the limit resets
  // (resets), when claude said when it does.
  static of(limit: UsageLimit | undefined, now: number) {
    const shown = limit !== undefined && limit.percent >= UsageWarning.WARN_AT && !(limit.resetsAt && limit.resetsAt <= now);
    const full = shown && limit.percent >= 100;
    const kind = shown ? UsageWarning.windowKind(limit.window) : 'unknown';
    const label = full ? 'Usage limit reached' : kind === 'weekly' ? 'Approaching weekly limit' : 'Approaching limit';
    // 100% only once it's reached: just short of it reads 99%, never "approaching" and 100%.
    const percent = full ? 100 : Math.min(99, Math.round(limit?.percent ?? 0));
    const resets = shown && limit.resetsAt ? UsageWarning.timeLeft(limit.resetsAt - now) : undefined;
    const detail = resets ? `${UsageWarning.USED[kind](percent)} Resets in ${resets}.` : UsageWarning.USED[kind](percent);
    return { shown, full, label, detail, resets };
  }

  // Draws the component that calls it again when the limit of a reading (limit) resets,
  // so the sign goes then. It keeps the time it read then, which is new, rather than a
  // count, as nothing needs counting.
  static useRedrawAtReset(limit: UsageLimit | undefined) {
    const [, setNow] = useState(0);
    useEffect(() => {
      const left = limit?.resetsAt ? limit.resetsAt - Date.now() : 0;
      if (left <= 0) return;
      const timer = setTimeout(() => setNow(Date.now()), Math.min(left, 2 ** 31 - 1));
      return () => clearTimeout(timer);
    }, [limit]);
  }

  // How long until a limit resets (ms), close enough to plan around: "40m", "2h 15m", "4d".
  private static timeLeft(ms: number) {
    const minutes = Math.max(1, Math.round(ms / 60_000));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }

  // Which of the account's windows a limit is, as claude names it.
  private static windowKind(window: string | undefined): 'session' | 'weekly' | 'unknown' {
    if (window === 'five_hour') return 'session';
    if (window?.startsWith('seven_day')) return 'weekly';
    return 'unknown';
  }
}
