import { useState } from 'react';
import { LimitTones } from '../lib/limitTones';
import { UsageStory } from '../lib/usageStory';
import type { UsageMoment } from '../lib/usageStory';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitBanner } from './LimitBanner';
import { LimitSign } from './LimitSign';
import { MiniWindow } from './MiniWindow';
import { MomentSwitch } from './MomentSwitch';
import { PaceBar } from './PaceBar';
import { UsageDialog } from './UsageDialog';
import { UsageTooltip } from './UsageTooltip';

// Option B: a line for each of the 5-hour and weekly limits at the sidebar's foot, over
// Skills, as the Claude Code extension's footer has them. Near a limit, the sign under
// the text box names it too.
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
      <UsageDialog open={detailsOpen} onOpenChange={setDetailsOpen} limits={limits} outlook={UsageStory.outlook(moment)} />
    </div>
  );
}

// The bars, one button over the foot rows, 10px in as they are, drawn as the Claude Code
// extension's footer draws its limits: a 20px line for each (limits), with its name in
// 11px grey, a short thin bar with the tick for how much of its window has passed
// (PaceBar), how much is used, "35%", and the time to its reset, "2h 10m", in the lighter
// grey, its figures of even width. Once Claude Code warns of a limit, its figure turns the
// darker amber, medium, and once it's reached, its figure and the time to its reset turn
// the darker red (LimitTones), while the sign under the text box names it. Pointing at it
// says when each resets (UsageTooltip), and a click opens the details (onOpen). It tints
// 4% as you point at it, as the rows do.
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
        className="mx-2 mb-1 grid shrink-0 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-1.5 rounded-lg px-2.5 py-1.5 text-left text-caption whitespace-nowrap text-muted-foreground tabular-nums outline-none focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        {limits.map((limit) => (
          <span key={limit.name} className="contents">
            <span className="flex h-5 items-center">{limit.name}</span>
            <PaceBar limit={limit} thin />
            <span className={`text-right ${LimitTones.FIGURE[limit.state]}`}>{limit.used}%</span>
            <span className={`text-right ${limit.state === 'reached' ? LimitTones.FIGURE.reached : 'text-passive'}`}>
              {limit.resetsIn}
            </span>
          </span>
        ))}
      </button>
    </UsageTooltip>
  );
}
