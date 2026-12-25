import { useState } from 'react';
import { ClockCircle } from '@mynaui/icons-react';
import { Banner } from '@/components/common/Banner';
import { PlanLimitWords } from '@/lib/planLimitWords';
import { AccountUsage } from '@/services/account-usage/accountUsage';

// The banner at the top of the centre panel once one of your plan's limits is reached, as
// claude last reported it (see AccountUsage), over the chat or the page in its place, as
// every chat waits until it resets: "You've hit your 5-hour limit. It resets at 3:45 PM,
// in 40m.", in Claude Code's own words, then Details, which opens Settings' Usage tab
// (onOpenUsage), and a ✕, which hides it until a limit is reached again. It goes once the
// limit resets. A limit that usage credits pay past brings no banner, as work goes on:
// the indicator under the text box says so.
//
// Its look is Banner's, as the update banner's is: a clock in the red, the words, Details
// as a link, and a ✕.
interface UsageLimitBannerProps {
  onOpenUsage: () => void;
}

export function UsageLimitBanner({ onOpenUsage }: UsageLimitBannerProps) {
  const usage = AccountUsage.usePlanUsage();
  // The limit the ✕ hid the banner for, by its window and when it resets.
  const [closedFor, setClosedFor] = useState<string>();
  const now = Date.now();
  const limit = usage?.limits.find((each) => each.state === 'reached' && !(each.resetsAt && each.resetsAt <= now));
  const key = limit ? `${limit.window}@${limit.resetsAt ?? ''}` : '';
  if (!limit || key === closedFor) return null;
  const resets = limit.resetsAt
    ? ` It resets ${PlanLimitWords.when(limit.resetsAt, now)}, in ${PlanLimitWords.timeLeft(limit.resetsAt, now)}.`
    : '';

  function handleOpenDetails() {
    onOpenUsage();
  }

  function handleClose() {
    setClosedFor(key);
  }

  return (
    <Banner
      icon={<ClockCircle size={16} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />}
      tone="problem"
      actions={
        <button
          type="button"
          onClick={handleOpenDetails}
          className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Details
        </button>
      }
      closeTooltip="Hide until a limit is reached again"
      onClose={handleClose}
    >
      You've hit your {PlanLimitWords.called(limit.window)}.{resets}
    </Banner>
  );
}
