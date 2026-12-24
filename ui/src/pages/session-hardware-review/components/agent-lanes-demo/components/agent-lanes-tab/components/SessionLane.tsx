import { TimeCursor } from '@/pages/session-hardware-review/components/TimeCursor';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';

// The first lane of option C: what the session takes, all its parts together (session), in
// near-black over its area, under the local machine's line in orange (machine), its CPU
// or its memory (measure), slots readings across, against the local machine (ceiling). Its
// figures are of now, or of the moment pointed at (back and onBackChange; see TimeCursor).
// The keyboard moves through time from here, for all the lanes.
//
// Its look: "This session" in 13px medium and its figure in 15px semibold at the right, with
// the machine's after a dash of its orange in 11px grey; the graph 48px tall, its lines
// 1.5px thick, with faint lines at its top and halfway.
interface SessionLaneProps {
  session: readonly Load[];
  machine: readonly Load[];
  measure: keyof Load;
  ceiling: number;
  slots: number;
  back: number | undefined;
  onBackChange: (back: number | undefined) => void;
}

export function SessionLane({ session, machine, measure, ceiling, slots, back, onBackChange }: SessionLaneProps) {
  const own = new GraphShape(
    session.map((load) => load[measure]),
    slots,
    ceiling,
  );
  const whole = new GraphShape(
    machine.map((load) => load[measure]),
    slots,
    ceiling,
  );
  const figure = LoadWords.of(Loads.at(session, back), measure);
  const machineFigure = LoadWords.of(Loads.at(machine, back), measure);

  return (
    <section aria-label="This session" className="flex shrink-0 flex-col gap-1.5 px-2">
      <div className="flex items-baseline gap-2">
        <h3 className="min-w-0 flex-1 truncate text-control font-medium text-foreground">This session</h3>
        <span className="flex shrink-0 items-center gap-1.5 text-caption text-muted-foreground tabular-nums">
          <span aria-hidden="true" className="h-0.5 w-2.5 rounded-full bg-graph-computer" />
          Local machine {machineFigure}
        </span>
        <span className="w-14 shrink-0 text-right text-subtitle text-foreground tabular-nums">{figure}</span>
      </div>
      <TimeCursor
        label={`${measure === 'cpu' ? 'CPU' : 'Memory'} over the last 10 minutes`}
        words={`this session ${figure}, the local machine ${machineFigure}`}
        slots={slots}
        back={back}
        onBackChange={onBackChange}
      >
        <svg aria-hidden="true" viewBox={`0 0 ${GraphShape.WIDTH} ${GraphShape.HEIGHT}`} preserveAspectRatio="none" className="h-12 w-full overflow-visible">
          {[0, GraphShape.HEIGHT / 2].map((y) => (
            <line key={y} x1={0} x2={GraphShape.WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
          ))}
          <path d={whole.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-graph-computer" />
          <path d={own.area()} className="fill-graph-app-fill" />
          <path d={own.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary" />
        </svg>
      </TimeCursor>
    </section>
  );
}
