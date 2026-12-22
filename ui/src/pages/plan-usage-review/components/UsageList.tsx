import { LimitTones } from '../lib/limitTones';
import type { PlanLimit } from '../lib/PlanLimit';
import { LimitMark } from './LimitMark';
import { PaceBar } from './PaceBar';

// Every limit of the account at a moment (limits), one under another, 16px apart, as the
// details popup and Settings' Usage tab list them. Each has its name in 14px medium
// near-black, with how much is used at the end of the line, "35% used", in 12px grey;
// its bar with the tick for how much of its window has passed (PaceBar); and under that
// when it resets, "Resets 3:45 PM · in 2h 10m". Once Claude Code warns of a limit, its
// line starts with its mark (LimitMark) and "Nearing the limit" in amber, or "Limit
// reached" in red.
interface UsageListProps {
  limits: PlanLimit[];
}

export function UsageList({ limits }: UsageListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {limits.map((limit) => (
        <li key={limit.name} className="flex flex-col gap-1.5">
          <p className="flex items-baseline gap-2">
            <span className="text-label font-medium text-foreground">{limit.name}</span>
            <span className="ml-auto text-small text-muted-foreground tabular-nums">{limit.used}% used</span>
          </p>
          <PaceBar limit={limit} />
          <p className="flex items-center gap-1.5 text-small text-muted-foreground tabular-nums">
            <LimitMark state={limit.state} size={13} />
            {limit.state !== 'normal' && (
              <span className={LimitTones.FIGURE[limit.state]}>
                {limit.state === 'reached' ? 'Limit reached' : 'Nearing the limit'} ·
              </span>
            )}
            <span>
              Resets {limit.resets} · in {limit.resetsIn}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
