// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how close your account is to its usage limit, from what claude reports of it
// during a turn, for each answer of a chat's runs (see TabClaude in tabClaude.main.ts).
// AccountUsage, in accountUsage.ts beside ClaudeInput.tsx, shares it with every chat, and
// UsageLimitSign shows it.
import type { UsageLimit } from '../../../../lib/bridge.ts';
import type { RateLimitInfo } from '../interfaces/RateLimitInfo.main.ts';
import type { RateLimitWindow } from '../interfaces/RateLimitWindow.main.ts';

// A window of the usage limit as claude reports it, with its name, such as 'five_hour'.
type NamedReading = RateLimitWindow & { window?: string };

export class UsageLimits {
  // How close your account is to its usage limit, from the last report of it claude made
  // during a turn (info, its rate_limit_info): { percent, window, resetsAt } for the
  // window nearest its limit, or undefined when claude made none. percent is how much of
  // that window is used, 100 once it's reached; window says which it is, as claude names
  // it ('five_hour', 'seven_day', ...); and resetsAt is when it starts again (a Date.now()
  // time), when claude says.
  static nearest(info: RateLimitInfo | undefined): UsageLimit | undefined {
    const known = UsageLimits.windowsOf(info).filter((reading) => Number.isFinite(reading.utilization) || reading.status === 'rejected');
    if (known.length === 0) return undefined;
    const nearest = known.reduce(UsageLimits.nearer);
    return {
      percent: UsageLimits.used(nearest) * 100,
      window: nearest.window ?? undefined,
      resetsAt: nearest.resetsAt ? nearest.resetsAt * 1000 : undefined,
    };
  }

  // The windows claude reports on (info), each with its name: those it names one by one,
  // or else the one the report is about. None without a report.
  private static windowsOf(info: RateLimitInfo | undefined): NamedReading[] {
    if (!info) return [];
    const windows: NamedReading[] = Object.entries(info.unifiedWindows ?? {}).map(([window, reading]) => ({ window, ...reading }));
    return windows.length > 0 ? windows : [{ ...info, window: info.rateLimitType }];
  }

  // How much of a window is used, from 0 to 1: all of it once claude says it's reached
  // (rejected).
  private static used(reading: RateLimitWindow) {
    return reading.status === 'rejected' ? 1 : (reading.utilization ?? 0);
  }

  // Of two windows, the fuller, and of two as full, the one that resets later.
  private static nearer(worst: NamedReading, reading: NamedReading) {
    const used = UsageLimits.used(reading);
    const worstUsed = UsageLimits.used(worst);
    return used > worstUsed || (used === worstUsed && (reading.resetsAt ?? 0) > (worst.resetsAt ?? 0)) ? reading : worst;
  }
}
