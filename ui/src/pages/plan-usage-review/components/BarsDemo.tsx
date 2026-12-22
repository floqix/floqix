import { useState } from 'react';
import { LimitTones } from '../lib/limitTones';
import { UsageStory } from '../lib/usageStory';
import type { UsageMoment } from '../lib/usageStory';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitBanner } from './LimitBanner';
import { LimitMark } from './LimitMark';
import { LimitSign } from './LimitSign';
import { MiniWindow } from './MiniWindow';
import { MomentSwitch } from './MomentSwitch';
import { PaceBar } from './PaceBar';
import { UsageDialog } from './UsageDialog';
import { UsageTooltip } from './UsageTooltip';

// Option B: a thin bar for each of the 5-hour and weekly limits at the sidebar's foot,
// over Skills. Near a limit, the sign under the text box names it too.
export function BarsDemo() {
  const [moment, setMoment] = useState<UsageMoment>('plenty');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const limits = UsageStory.limits(moment);

  function openDetails() {
    setDetailsOpen(true);
  }

  return (
    <div className="flex flex-col gap-3">
      <MomentSwitch
        hint="Point at the bars over Skills, or click them. Pick a moment to see how they change."
        moment={moment}
        onChange={setMoment}
      />
      <MiniWindow
        sidebarFoot={<FootBars limits={UsageStory.mainLimits(moment)} onOpen={openDetails} />}
        afterModel={<LimitSign limit={UsageStory.warned(limits)} onOpen={openDetails} />}
        overChat={<LimitBanner key={moment} limits={limits} onOpenDetails={openDetails} />}
      />
      <UsageDialog open={detailsOpen} onOpenChange={setDetailsOpen} limits={limits} />
    </div>
  );
}

// The bars, one button over the foot rows, 10px in as they are: for each limit (limits),
// its name in 11px grey, with how much is used at the end, "35%", over its thin bar with
// the tick for how much of its window has passed (PaceBar), 8px from the next. Once
// Claude Code warns of a limit, its mark (LimitMark) follows its name and its figure turns
// the darker amber, and once it's reached, the darker red, saying when it resets
// (LimitTones). Pointing at it says when each resets (UsageTooltip), and a click opens the
// details (onOpen). It tints 4% as you point at it, as the rows do.
interface FootBarsProps {
  limits: PlanLimit[];
  onOpen: () => void;
}

function FootBars({ limits, onOpen }: FootBarsProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <UsageTooltip limits={limits}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={handleClick}
        className="mx-2 mb-1 flex shrink-0 cursor-pointer flex-col gap-2 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        {limits.map((limit) => (
          <span key={limit.name} className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-caption text-muted-foreground">
              {limit.name}
              <LimitMark state={limit.state} size={11} />
              <span className={`ml-auto tabular-nums ${LimitTones.FIGURE[limit.state]}`}>
                {limit.state === 'reached' ? `Resets ${limit.resets}` : `${limit.used}%`}
              </span>
            </span>
            <PaceBar limit={limit} thin />
          </span>
        ))}
      </button>
    </UsageTooltip>
  );
}
