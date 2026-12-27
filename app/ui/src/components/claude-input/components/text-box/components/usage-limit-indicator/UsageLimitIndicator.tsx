// Adapted from the reference design's usage-limit indicator; see THIRD_PARTY_NOTICES.md.
// Modified from the original: reading the limits from claude's own reports (see
// UsageLimits in src/components/claude-input/lib/tab-claude-manager/tab-claude/usageLimits.main.ts),
// showing only while Claude Code warns of one, naming it, opening Settings' Usage tab,
// and leaving out the second slot it keeps for agents that report two windows.

import { ChartPie, ClockCircle } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { AccountUsage } from '@/services/account-usage/accountUsage';
import { UsageWarning } from './lib/usageWarning';

// A warning beside the context meter under the text box, while Claude Code warns of one
// of your plan's limits (see UsageWarning): a pie, for a share used, in amber (caution)
// while the limit is near or usage credits pay past it, and once it's reached, a red
// clock (destructive), for the wait until it resets, each 14px on a round 22px spot that
// pops in from half its size over 280ms. The pie reads apart from the amber triangle that
// marks max effort in the effort picker beside it. The limits are the plan's (see
// AccountUsage), so every chat shows the same, and the indicator goes once the limit
// resets. A click opens Settings' Usage tab (onOpenUsage), with every limit.
//
// Pointing at it for 400ms, or keyboard focus, shows 6px above it what it means, with
// no pointed tip: the icon again in 13px and "Approaching your weekly limit" (or "5-hour
// limit reached", or "Using usage credits") in medium 12px of its colour, then "84% used
// · resets in 1d 22h" in 11.5px grey, on a white card with 10px corners and a faint edge.
// Screen readers hear the same when they reach it, and a change in it as it happens. The
// look is in UsageLimitIndicator.css, beside this file.
interface UsageLimitIndicatorProps {
  onOpenUsage: () => void;
}

export function UsageLimitIndicator({ onOpenUsage }: UsageLimitIndicatorProps) {
  const usage = AccountUsage.usePlanUsage();
  const { shown, state, label, detail, resets } = UsageWarning.of(usage, Date.now());
  const full = state === 'reached';
  const Icon = full ? ClockCircle : ChartPie;

  function handleClick() {
    onOpenUsage();
  }

  return (
    <>
      {shown && (
        <Tooltip.Provider delayDuration={400} disableHoverableContent>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button type="button" aria-label={`${label}. ${detail}`} data-full={full || undefined} onClick={handleClick} className="usage-limit-indicator">
                <Icon viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                sideOffset={6}
                className="usage-limit-tooltip pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-lg border border-border-overlay bg-popover px-3 py-2 whitespace-nowrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
              >
                <span className="usage-limit-tooltip-title" data-full={full || undefined}>
                  <Icon viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
                  {label}
                </span>
                <span className="usage-limit-tooltip-meta">{detail}</span>
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      )}
      {/* Says when the indicator comes, changes or goes, wherever the pointer is. It
          stays in the page, empty while there's nothing to say, or the change goes
          unheard. */}
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {shown ? `${label}${resets ? `. Resets in ${resets}` : ''}` : ''}
      </span>
    </>
  );
}
