import { Fragment, useState } from 'react';
import { LimitTones } from '../lib/limitTones';
import { UsageStory } from '../lib/usageStory';
import type { UsageMoment } from '../lib/usageStory';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitBanner } from './LimitBanner';
import { LimitMark } from './LimitMark';
import { LimitSign } from './LimitSign';
import { MiniWindow } from './MiniWindow';
import { MomentSwitch } from './MomentSwitch';
import { UsageDialog } from './UsageDialog';
import { UsageTooltip } from './UsageTooltip';

// Option A: a Usage row at the sidebar's foot, over Skills, with the 5-hour and weekly
// limits' figures at its end. Near a limit, the sign under the text box names it too.
export function RowDemo() {
  const [moment, setMoment] = useState<UsageMoment>('plenty');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const limits = UsageStory.limits(moment);

  function openDetails() {
    setDetailsOpen(true);
  }

  return (
    <div className="flex flex-col gap-3">
      <MomentSwitch
        hint="Point at the Usage row over Skills, or click it. Pick a moment to see how it changes."
        moment={moment}
        onChange={setMoment}
      />
      <MiniWindow
        sidebarFoot={<UsageRow limits={UsageStory.mainLimits(moment)} onOpen={openDetails} />}
        afterModel={<LimitSign limit={UsageStory.warned(limits)} onOpen={openDetails} />}
        overChat={<LimitBanner key={moment} limits={limits} onOpenDetails={openDetails} />}
      />
      <UsageDialog open={detailsOpen} onOpenChange={setDetailsOpen} limits={limits} outlook={UsageStory.outlook(moment)} />
    </div>
  );
}

// The row: "Usage", and at its end each of its limits (limits) as a figure, "5h 35% ·
// Week 14%", in 11px grey with figures of even width. Once Claude Code warns of a limit,
// its figure starts with the limit's mark (LimitMark) and turns the darker amber, or
// once it's reached, the darker red (LimitTones). Pointing at it says when each resets
// (UsageTooltip), and a click opens the details (onOpen).
//
// It's drawn as the Skills, Performance and Settings rows under it are: a 32px row of
// 14px medium grey text, 10px in, whose text darkens as you point at it, tinted 4% with
// a mouse or keyboard focus.
interface UsageRowProps {
  limits: PlanLimit[];
  onOpen: () => void;
}

function UsageRow({ limits, onOpen }: UsageRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <UsageTooltip limits={limits}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={handleClick}
        className="mx-2 mb-0.5 flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg pr-2 pl-2.5 text-left text-label font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <span className="truncate">Usage</span>
        <span className="ml-auto flex items-center gap-1 text-caption font-normal whitespace-nowrap tabular-nums">
          {limits.map((limit, index) => (
            <Fragment key={limit.name}>
              {index > 0 && <span aria-hidden="true">·</span>}
              <span className={`flex items-center gap-1 ${LimitTones.FIGURE[limit.state]}`}>
                <LimitMark state={limit.state} size={11} />
                {limit.short} {limit.used}%
              </span>
            </Fragment>
          ))}
        </span>
      </button>
    </UsageTooltip>
  );
}
