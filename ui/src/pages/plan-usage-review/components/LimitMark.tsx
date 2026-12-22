import { ChartPie, ClockCircle } from '@mynaui/icons-react';
import type { PlanLimit } from '../lib/PlanLimit';

// The mark of a limit that needs a look (state): a pie, for a share of it used, in amber
// while Claude Code warns that it's near, and a clock in red once it's reached, for the
// wait until it resets. Nothing while there's room. Drawn size px across in the app's
// thin stroke, as the usage-limit sign's icons are. The pie reads apart from the amber
// triangle that marks max effort beside the model's name, which today's sign repeats.
interface LimitMarkProps {
  state: PlanLimit['state'];
  size: number;
}

export function LimitMark({ state, size }: LimitMarkProps) {
  if (state === 'normal') return null;
  const Icon = state === 'reached' ? ClockCircle : ChartPie;

  return (
    <span className={`flex shrink-0 ${state === 'reached' ? 'text-destructive' : 'text-caution'}`}>
      <Icon size={size} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </span>
  );
}
