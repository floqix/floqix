import { MeterBar } from '@/components/performance-monitor/components/MeterBar';
import { LimitTones } from '../lib/limitTones';
import type { PlanLimit } from '../lib/PlanLimit';

// A limit's bar: the Performance page's bar (MeterBar), filled from the left with how
// much of the limit is used, in the accent blue, amber once Claude Code warns, or red once
// it's reached (see LimitTones), 6px tall, or 4px thin. A 2px grey tick crosses it at how
// much of the limit's window has passed, so a fill past the tick is ahead of an even pace
// and one short of it has room to spare. Screen readers hear it as a meter, with how much
// is used and when it resets.
interface PaceBarProps {
  limit: PlanLimit;
  thin?: boolean;
}

export function PaceBar({ limit, thin = false }: PaceBarProps) {
  return (
    <div
      role="meter"
      aria-label={limit.name}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={limit.used}
      aria-valuetext={`${limit.used}% used, resets ${limit.resets}`}
      className="relative flex w-full items-center"
    >
      <MeterBar parts={[{ value: limit.used, tone: LimitTones.BAR[limit.state] }]} total={100} thin={thin} />
      <span
        aria-hidden="true"
        className={`absolute w-0.5 -translate-x-1/2 rounded-full bg-muted-foreground ${thin ? 'h-2' : 'h-2.5'}`}
        style={{ left: `${limit.passed}%` }}
      />
    </div>
  );
}
