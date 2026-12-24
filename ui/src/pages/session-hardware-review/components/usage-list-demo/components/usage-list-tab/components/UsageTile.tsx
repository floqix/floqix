import { GraphTop } from '@/pages/session-hardware-review/components/GraphTop';
import { TimeCursor } from '@/pages/session-hardware-review/components/TimeCursor';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';

// One of the two graphs at the top of option A's tab: what it's of (title), the session's
// figure (figure) out of what the system has in use (systemFigure), the most it
// took over the time the graph shows (peak), as a spike that's over is easily missed, and
// under them the session's line (session) in near-black, over its area, below the whole
// system's (system) in orange, as the Performance page colours the two, the oldest
// reading first, slots readings across, against a top (ceiling), which the words over the
// graph name (ceilingWords). The gap between the lines is the rest of the system.
// While a row of the list is pointed at, its share (highlighted) takes the near-black, and
// the session's turns grey behind it. Pointing at the graph goes back in time (back and
// onBackChange; see TimeCursor), when the figures are that moment's.
//
// Its look: a white card with 10px corners and the hairline, as a pull request's; the name
// in 12px medium grey, with the peak in 11px light grey at the right; the figure in 21px
// semibold, with the system's in 11px grey after it, or under it in a narrow panel; the
// graph 56px tall, its lines 1.5px thick, with faint lines across at the top and halfway.
interface UsageTileProps {
  title: string;
  figure: string;
  peak: string;
  systemFigure: string;
  session: readonly number[];
  system: readonly number[];
  highlighted: readonly (number | undefined)[] | undefined;
  ceiling: number;
  ceilingWords: string;
  slots: number;
  back: number | undefined;
  onBackChange: (back: number | undefined) => void;
}

export function UsageTile({ title, figure, peak, systemFigure, session, system, highlighted, ceiling, ceilingWords, slots, back, onBackChange }: UsageTileProps) {
  const whole = new GraphShape(system, slots, ceiling);
  const own = new GraphShape(session, slots, ceiling);
  const share = highlighted ? new GraphShape(highlighted, slots, ceiling) : undefined;

  return (
    <section aria-label={title} className="@container flex min-w-0 flex-col gap-2 rounded-[10px] border border-border bg-card p-3">
      <div className="flex flex-col">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-small font-medium text-muted-foreground">{title}</h3>
          <span className="text-caption text-passive tabular-nums">Peak {peak}</span>
        </div>
        <p className="flex items-baseline gap-x-1.5 whitespace-nowrap tabular-nums @max-[180px]:flex-col">
          <span className="text-heading text-foreground">{figure}</span>
          <span className="truncate text-caption text-muted-foreground">of the {systemFigure} in use</span>
        </p>
      </div>
      <div className="flex flex-col">
        <GraphTop words={ceilingWords} />
        <TimeCursor
          label={`${title} over the last 5 minutes`}
          words={`this session ${figure}, the system ${systemFigure}`}
          slots={slots}
          back={back}
          onBackChange={onBackChange}
        >
          <svg aria-hidden="true" viewBox={`0 0 ${GraphShape.WIDTH} ${GraphShape.HEIGHT}`} preserveAspectRatio="none" className="h-14 w-full overflow-visible">
            {[0, GraphShape.HEIGHT / 2].map((y) => (
              <line key={y} x1={0} x2={GraphShape.WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
            ))}
            <path d={whole.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-graph-computer" />
            <path d={own.area()} className="fill-graph-app-fill" />
            <path d={own.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className={`fill-none ${share ? 'stroke-passive' : 'stroke-primary'}`} />
            {share ? (
              <>
                <path d={share.area()} className="fill-graph-app-fill" />
                <path d={share.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary" />
              </>
            ) : null}
          </svg>
        </TimeCursor>
      </div>
    </section>
  );
}
