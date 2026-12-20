// Adapted from the reference design's usage-limit sign; see THIRD_PARTY_NOTICES.md.
// Modified from the original: reading the limit from claude's own reports (see
// UsageLimits in src/components/claude-input/lib/usageLimits.main.ts), and leaving out the
// second slot it keeps for agents that report two windows.

import { useEffect, useState } from 'react';
import { ClockCircle, DangerTriangle } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { AccountUsage } from '@/components/claude-input/accountUsage';

// The sign shows once the account's nearest usage limit is this full, in percent.
const WARN_AT = 82;

// How long until a limit resets, close enough to plan around: "40m", "2h 15m", "4d".
function formatReset(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

// Which of the account's windows a limit is, as claude names it.
function windowKind(window: string | undefined) {
  if (window === 'five_hour') return 'session';
  if (window?.startsWith('seven_day')) return 'weekly';
  return 'unknown';
}

const USED = {
  session: (percent: number) => `Session usage limit ${percent}% used.`,
  weekly: (percent: number) => `Weekly usage limit ${percent}% used.`,
  unknown: (percent: number) => `Usage limit ${percent}% used.`,
};

// A warning that your account is near its usage limit, beside the context meter under
// the text box: once the nearest limit is 82% used, an amber triangle (caution), 14px on
// a round 22px spot, which pops in from half its size over 280ms; once the limit is
// reached, a red clock (destructive) instead. The limit is the account's (see
// AccountUsage), so every chat shows the same, and it goes once the limit resets.
//
// Pointing at it for 400ms, or keyboard focus, shows 6px above it what it means, with
// no pointed tip: the sign again in 13px and "Approaching weekly limit" (or
// "Approaching limit", or "Usage limit reached") in medium 12px of its colour, then
// "Weekly usage limit 91% used. Resets in 4d." in 11.5px grey, on a white card with
// 10px corners and a faint edge. Screen readers hear the same when they reach it, and
// a change in it as it happens. The look is in UsageLimitSign.css, beside this file.
export function UsageLimitSign() {
  const limit = AccountUsage.useUsageLimit();
  // Renders again when the limit resets, so the sign goes.
  const [, setResetTick] = useState(0);

  useEffect(() => {
    const left = limit?.resetsAt ? limit.resetsAt - Date.now() : 0;
    if (left <= 0) return;
    const timer = setTimeout(() => setResetTick((tick) => tick + 1), Math.min(left, 2 ** 31 - 1));
    return () => clearTimeout(timer);
  }, [limit]);

  const shown = limit && limit.percent >= WARN_AT && !(limit.resetsAt && limit.resetsAt <= Date.now());
  const full = shown && limit.percent >= 100;
  const kind = shown ? windowKind(limit.window) : 'unknown';
  const label = full ? 'Usage limit reached' : kind === 'weekly' ? 'Approaching weekly limit' : 'Approaching limit';
  // 100% only once it's reached: just short of it reads 99%, never "approaching" and 100%.
  const percent = full ? 100 : Math.min(99, Math.round(limit?.percent ?? 0));
  const resets = shown && limit.resetsAt ? formatReset(limit.resetsAt - Date.now()) : undefined;
  const detail = resets ? `${USED[kind](percent)} Resets in ${resets}.` : USED[kind](percent);
  const Icon = full ? ClockCircle : DangerTriangle;

  return (
    <>
      {shown && (
        <Tooltip.Provider delayDuration={400} disableHoverableContent>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button type="button" aria-label={`${label}. ${detail}`} data-full={full || undefined} className="usage-limit-sign">
                <Icon viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                sideOffset={6}
                className="usage-limit-tip pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-lg border border-border-overlay bg-popover px-3 py-2 whitespace-nowrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
              >
                <span className="usage-limit-tip-title" data-full={full || undefined}>
                  <Icon viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
                  {label}
                </span>
                <span className="usage-limit-tip-meta">{detail}</span>
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      )}
      {/* Says when the sign comes, changes or goes, wherever the pointer is. It stays
          in the page, empty while there's nothing to say, or the change goes unheard. */}
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {shown ? `${label}${resets ? `. Resets in ${resets}` : ''}` : ''}
      </span>
    </>
  );
}
