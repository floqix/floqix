// How close your account is to its usage limit (see UsageLimits in
// src/components/claude-input/lib/tab-claude/usageLimits.main.ts):
// how much of the window nearest its limit is used (percent, 100 once it's reached),
// which window that is, as claude names it ('five_hour', 'seven_day', ...), and when it
// starts again (resetsAt, a Date.now() time), when claude says.
export interface UsageLimit {
  percent: number;
  window?: string;
  resetsAt?: number;
}
