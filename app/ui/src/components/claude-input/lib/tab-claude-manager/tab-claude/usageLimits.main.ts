// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how much of your Claude plan is used, from what claude reports of it during a
// turn, for each answer of a chat's runs (see TabClaude in tabClaude.main.ts).
// AccountUsage, in src/services/account-usage/accountUsage.ts, shares it with every chat, and the
// indicator under the text box, the banner over the chat and Settings' Usage tab show it.
import type { PlanLimit, PlanUsage } from '../../../../../lib/bridge.ts';
import type { RateLimitInfo } from '../../../../../lib/claude-client/interfaces/RateLimitInfo.main.ts';
import type { RateLimitWindow } from '../../../../../lib/claude-client/interfaces/RateLimitWindow.main.ts';

// A window of the usage limit as claude reports it, with its name, such as 'five_hour'.
type NamedReading = RateLimitWindow & { window?: string };

export class UsageLimits {
  // The window claude reports on for usage credits themselves, which isn't one of the
  // plan's limits.
  private static readonly CREDITS_WINDOW = 'overage';

  // The last report claude made, and when it came (a Date.now() time).
  private info: RateLimitInfo | undefined;
  private at = 0;

  // claude has just reported info.
  reported(info: RateLimitInfo | undefined) {
    this.info = info;
    this.at = Date.now();
  }

  // claude reported info before the app last quit, at a time the app gives once it has read
  // again all of what claude printed then (see setReportedAt).
  reportedEarlier(info: RateLimitInfo | undefined) {
    this.info = info;
  }

  setReportedAt(at: number) {
    this.at = at;
  }

  // When the last report came.
  reportedAt() {
    return this.at;
  }

  // How much of your plan is used, by the last report (see reading).
  latest() {
    return UsageLimits.reading(this.info, this.at);
  }

  // How much of your plan is used, from the last report of it claude made during a turn
  // (info, its rate_limit_info), which came at readAt (a Date.now() time): each limit it
  // names, with how much of it is used, when it resets and its state (see PlanLimit),
  // and readAt. Undefined when claude made no report, or one with no limit in it, as a
  // claude signed in with an API key, which has no plan limits, makes.
  static reading(info: RateLimitInfo | undefined, readAt: number): PlanUsage | undefined {
    if (!info) return undefined;
    const limits = UsageLimits.windowsOf(info)
      .filter((reading) => UsageLimits.isPlanLimit(info, reading))
      .map((reading) => UsageLimits.limitOf(info, reading));
    return limits.length > 0 ? { limits, readAt } : undefined;
  }

  // The windows claude reports on (info), each with its name: those it names one by one,
  // or else the one the report is about.
  private static windowsOf(info: RateLimitInfo): NamedReading[] {
    const windows: NamedReading[] = Object.entries(info.unifiedWindows ?? {}).map(([window, reading]) => ({ window, ...reading }));
    return windows.length > 0 ? windows : [{ ...info, window: info.rateLimitType }];
  }

  // Whether a window claude reports on (reading) is one of the plan's limits that it says
  // something about: one with a name, other than the usage credits', and either how much
  // of it is used or that Claude Code warns of it.
  private static isPlanLimit(info: RateLimitInfo, reading: NamedReading) {
    if (!reading.window || reading.window === UsageLimits.CREDITS_WINDOW) return false;
    return Number.isFinite(reading.utilization) || UsageLimits.stateOf(info, reading) !== 'normal';
  }

  // A window claude reports on (reading) as a limit of the plan: all of it used once it's
  // reached, and resetsAt in ms, as Date.now() counts.
  private static limitOf(info: RateLimitInfo, reading: NamedReading): PlanLimit {
    const state = UsageLimits.stateOf(info, reading);
    const used = state === 'reached' || state === 'credits' ? 1 : Math.min(1, Math.max(0, reading.utilization ?? 0));
    return { window: reading.window ?? '', percent: used * 100, resetsAt: reading.resetsAt ? reading.resetsAt * 1000 : undefined, state };
  }

  // What Claude Code says of a window (reading) in its report (info): the window's own
  // status where it gives one, or else the report's, for the window it's about
  // (rateLimitType). 'allowed_warning' warns that the limit is near (nearing), and
  // 'rejected' says it's reached (reached), unless usage credits pay for what's used past
  // it (credits).
  private static stateOf(info: RateLimitInfo, reading: NamedReading): PlanLimit['state'] {
    const status = reading.status ?? (reading.window === info.rateLimitType ? info.status : undefined);
    if (status === 'allowed_warning') return 'nearing';
    if (status !== 'rejected') return 'normal';
    return UsageLimits.creditsPay(info) ? 'credits' : 'reached';
  }

  // Whether usage credits pay for what's used past a reached limit, as claude says in its
  // report (info).
  private static creditsPay(info: RateLimitInfo) {
    return info.isUsingOverage === true || info.overageStatus === 'allowed' || info.overageStatus === 'allowed_warning';
  }
}
