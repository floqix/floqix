import { useState } from 'react';
import { ClockCircle, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { ColumnArea } from '@/lib/columnArea';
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
// Its look is the update banner's (see UpdateBanner): a white card at the top of the
// panel's column (centre-column), 12px down, 44px tall, with the hairline edge, 10px
// corners and the small raised button's line under it, fading in over 200ms. In it, 12px
// in at the start: a 16px clock in the red, the words in 13px near-black, Details as a
// link, and a quiet ✕ (IconButton).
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
    // In the panel's column, as the chat's conversation and text box are (see
    // CentrePanel), 16px in at the left and 44px at the right, as the chat keeps them.
    <div ref={ColumnArea.ref} className="shrink-0 pt-3 pr-11 pl-4">
      <div
        role="status"
        className="centre-column flex h-11 animate-in items-center gap-2.5 rounded-[10px] border border-border bg-card pr-2 pl-3 shadow-elevation-sm duration-200 fade-in-0 motion-reduce:animate-none"
      >
        <span className="flex text-destructive">
          <ClockCircle size={16} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 truncate text-control text-foreground">
          You've hit your {PlanLimitWords.called(limit.window)}.{resets}
        </p>
        <button
          type="button"
          onClick={handleOpenDetails}
          className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Details
        </button>
        <IconButton label="Close" tooltip="Hide until a limit is reached again" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
