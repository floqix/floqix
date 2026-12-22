import { useState } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { UsageStory } from '../lib/usageStory';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitMark } from './LimitMark';

// The banner at the top of the chat once one of the account's limits (limits) is
// reached, the same in every option, as every chat is stopped at once: its red clock
// (LimitMark), then "You've hit your 5-hour limit. It resets at 3:45 PM, in 40m.", in
// Claude Code's own words, then Details, a link that opens them (onOpenDetails), and a
// quiet ✕ that closes it until the demo shows another moment, which draws it afresh.
// Nothing shows while no limit is reached.
//
// It's drawn as the update banner is: a white card 44px tall, 12px down, with the
// hairline edge, 10px corners and the small raised line under it, fading in over 200ms,
// its words in 13px near-black.
interface LimitBannerProps {
  limits: PlanLimit[];
  onOpenDetails: () => void;
}

export function LimitBanner({ limits, onOpenDetails }: LimitBannerProps) {
  const [closed, setClosed] = useState(false);
  const limit = UsageStory.warned(limits);
  if (!limit || limit.state !== 'reached' || closed) return null;

  function handleOpenDetails() {
    onOpenDetails();
  }

  function handleClose() {
    setClosed(true);
  }

  return (
    <div className="shrink-0 px-4 pt-3">
      <div
        role="status"
        className="mx-auto flex h-11 w-full max-w-[540px] animate-in items-center gap-2.5 rounded-[10px] border border-border bg-card pr-2 pl-3 shadow-elevation-sm duration-200 fade-in-0 motion-reduce:animate-none"
      >
        <LimitMark state={limit.state} size={16} />
        <p className="min-w-0 flex-1 truncate text-control text-foreground">
          You've hit your {limit.called}. It resets at {limit.resets}, in {limit.resetsIn}.
        </p>
        <button
          type="button"
          onClick={handleOpenDetails}
          className="shrink-0 cursor-pointer rounded-sm text-control whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Details
        </button>
        <IconButton label="Close" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
