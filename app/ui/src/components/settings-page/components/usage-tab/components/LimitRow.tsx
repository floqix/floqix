import { ChartPie, ClockCircle } from '@mynaui/icons-react';
import { MeterBar } from '@/components/common/MeterBar';
import type { MeterTone } from '@/components/common/lib/meter-tone/meterTone';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import type { PlanLimit } from '@/lib/bridge';
import type { PlanLimitState } from '@/lib/plan-limit-state/planLimitState';
import { PlanLimitStates } from '@/lib/plan-limit-state/planLimitStates';
import { PlanLimitWords } from '@/lib/planLimitWords';
import { LimitWindows } from '../lib/limitWindows';

// The bar's colour in each state of a limit: the accent blue while there's room, amber
// once Claude Code warns of it or usage credits pay past it, and red once it's reached.
const TONES = new Map<PlanLimitState, MeterTone>([
  [PlanLimitStates.NORMAL, MeterTones.ACCENT_BLUE],
  [PlanLimitStates.NEARING, MeterTones.CAUTION],
  [PlanLimitStates.CREDITS, MeterTones.CAUTION],
  [PlanLimitStates.REACHED, MeterTones.DESTRUCTIVE],
]);

// One of your plan's limits (limit) as of now (a Date.now() time), a row of the Usage
// tab's card: its name in 14px near-black, with how much is used at the end of the line,
// "35% used", in 13px grey; its bar (MeterBar), with a 2px grey tick across it at how
// much of its window has passed, so a fill past the tick is ahead of an even pace; and
// under the bar, when it resets, "Resets 3:45 PM · in 2h 10m", after what Claude Code
// says of it: "Nearing the limit" in the darker amber after a pie, "Usage credits are
// paying" after the same, or "Limit reached" in the darker red after a clock. A limit
// that has reset since claude reported it says so, over an empty bar, until the next
// reading. It's 16px in at the sides and 10px from top and bottom, with the hairline over
// it when it follows another row (divided), as the Updates tab's rows are. Screen readers
// hear the bar as a meter.
interface LimitRowProps {
  limit: PlanLimit;
  now: number;
  divided: boolean;
}

export function LimitRow({ limit, now, divided }: LimitRowProps) {
  const name = PlanLimitWords.name(limit.window);
  const reset = Boolean(limit.resetsAt && limit.resetsAt <= now);
  const percent = reset ? 0 : Math.round(limit.percent);
  const passed = reset ? undefined : LimitWindows.passed(limit, now);

  return (
    <div className={`flex flex-col gap-1.5 px-4 py-2.5 ${divided ? 'border-t border-border' : ''}`}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-label text-foreground">{name}</span>
        <span className="text-control text-muted-foreground tabular-nums">{reset ? 'Reset' : `${percent}% used`}</span>
      </div>
      <div
        role="meter"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={reset ? 'Reset' : `${percent}% used`}
        className="relative flex items-center"
      >
        <MeterBar parts={[{ value: percent, tone: TONES.get(PlanLimitStates.of(limit.state)) ?? MeterTones.ACCENT_BLUE }]} total={100} />
        {passed !== undefined && (
          <span aria-hidden="true" className="absolute h-2.5 w-0.5 -translate-x-1/2 rounded-full bg-muted-foreground" style={{ left: `${passed * 100}%` }} />
        )}
      </div>
      <p className="flex flex-wrap items-center gap-x-1.5 text-control text-muted-foreground tabular-nums">
        {reset && limit.resetsAt ? (
          <span>Reset {PlanLimitWords.time(limit.resetsAt, now)}. Your next message brings a new reading.</span>
        ) : (
          <>
            <LimitState state={limit.state} />
            {limit.resetsAt ? (
              <span>
                Resets {PlanLimitWords.time(limit.resetsAt, now)} · in {PlanLimitWords.timeLeft(limit.resetsAt, now)}
              </span>
            ) : null}
          </>
        )}
      </p>
    </div>
  );
}

// What Claude Code says of a limit (state), after its icon, before when it resets:
// "Nearing the limit ·" after an amber pie, "Usage credits are paying ·" after the same,
// or "Limit reached ·" after a red clock, each 13px and medium in the darker shade of its
// colour. Nothing while there's room.
interface LimitStateProps {
  state: string;
}

function LimitState({ state }: LimitStateProps) {
  if (state === 'normal') return null;
  const reached = state === 'reached';
  const Icon = reached ? ClockCircle : ChartPie;
  const words = reached ? 'Limit reached' : state === 'credits' ? 'Usage credits are paying' : 'Nearing the limit';

  return (
    <span className={`flex items-center gap-1.5 font-medium ${reached ? 'text-destructive-heading' : 'text-caution-heading'}`}>
      <span className={`flex ${reached ? 'text-destructive' : 'text-caution'}`}>
        <Icon size={13} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
      </span>
      {words} ·
    </span>
  );
}
