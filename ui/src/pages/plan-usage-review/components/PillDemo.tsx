import { useState } from 'react';
import { MeterBar } from '@/components/performance-monitor/components/MeterBar';
import { LimitTones } from '../lib/limitTones';
import { UsageStory } from '../lib/usageStory';
import type { UsageMoment } from '../lib/usageStory';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitBanner } from './LimitBanner';
import { LimitMark } from './LimitMark';
import { MiniWindow } from './MiniWindow';
import { MomentSwitch } from './MomentSwitch';
import { UsageDialog } from './UsageDialog';
import { UsageTooltip } from './UsageTooltip';

// Option C: a pill after the model's name under the text box, which is both the figure
// and the warning.
export function PillDemo() {
  const [moment, setMoment] = useState<UsageMoment>('plenty');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const limits = UsageStory.limits(moment);

  function openDetails() {
    setDetailsOpen(true);
  }

  return (
    <div className="flex flex-col gap-3">
      <MomentSwitch
        hint="Point at the pill after Opus 5.5 Max, or click it. Pick a moment to see how it changes."
        moment={moment}
        onChange={setMoment}
      />
      <MiniWindow
        afterModel={<UsagePill limits={UsageStory.mainLimits(moment)} onOpen={openDetails} />}
        overChat={<LimitBanner key={moment} limits={limits} onOpenDetails={openDetails} />}
      />
      <UsageDialog open={detailsOpen} onOpenChange={setDetailsOpen} limits={limits} outlook={UsageStory.outlook(moment)} />
    </div>
  );
}

// The pill, drawn as the agents pill is: 18px tall and fully round, 8px in at the sides,
// on the quiet grey that darkens as you point at it, its words in the chat's grey 11px
// text. In it, two tiny bars, 12px wide, the 5-hour limit over the weekly (limits), then
// the figure of the one that matters most (see UsageStory.nearest), "5h 35%". Once
// Claude Code warns of a limit, its bar turns amber and the figure, now that limit's,
// the darker amber after its mark (LimitMark); once it's reached, red, and the figure
// says when it resets. Pointing at it says both (UsageTooltip), and a click opens the
// details (onOpen).
interface UsagePillProps {
  limits: PlanLimit[];
  onOpen: () => void;
}

function UsagePill({ limits, onOpen }: UsagePillProps) {
  const nearest = UsageStory.nearest(limits);

  function handleClick() {
    onOpen();
  }

  return (
    <UsageTooltip limits={limits}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={handleClick}
        className="ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-secondary px-2 text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="flex w-3 flex-col gap-0.5">
          {limits.map((limit) => (
            <MeterBar key={limit.name} parts={[{ value: limit.used, tone: LimitTones.BAR[limit.state] }]} total={100} thin />
          ))}
        </span>
        <LimitMark state={nearest.state} size={11} />
        <span className={`text-caption whitespace-nowrap tabular-nums ${LimitTones.FIGURE[nearest.state]}`}>
          {nearest.state === 'reached' ? `Resets ${nearest.resets}` : `${nearest.short} ${nearest.used}%`}
        </span>
      </button>
    </UsageTooltip>
  );
}
