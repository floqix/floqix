import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { Loads } from '@/pages/session-hardware-review/lib/loads';

// How many readings the graph holds: 5 minutes, as the graphs of the whole session do.
const SLOTS = 150;

// The top of every row's graph, a share of the machine's CPU in percent, the same for all,
// so their heights compare.
const CEILING = 50;

// The small graph of a row in a list: the CPU that one part of the session took over the
// last 5 minutes (history), so a burst tells itself from what goes on all the time. The
// line breaks where nothing of it ran. While a larger graph is pointed at, a hairline marks
// the same moment here (back). It's a picture of figures written beside it, so screen
// readers skip it. A part that has ended draws in grey (ended).
//
// Its look: 64px by 24px, a grey area under a near-black line 1px thick, on a faint line.
interface SmallGraphProps {
  history: readonly Load[];
  ended?: boolean;
  back?: number;
}

export function SmallGraph({ history, ended = false, back }: SmallGraphProps) {
  const shape = new GraphShape(Loads.readings(history, 'cpu'), SLOTS, CEILING);

  return (
    <span aria-hidden="true" className="relative block h-6 w-16 shrink-0">
      <svg viewBox={`0 0 ${GraphShape.WIDTH} ${GraphShape.HEIGHT}`} preserveAspectRatio="none" className="size-full overflow-visible">
        <line x1={0} x2={GraphShape.WIDTH} y1={GraphShape.HEIGHT} y2={GraphShape.HEIGHT} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
        <path d={shape.area()} className="fill-graph-app-fill" />
        <path d={shape.line()} strokeWidth={1} vectorEffect="non-scaling-stroke" className={`fill-none ${ended ? 'stroke-passive' : 'stroke-primary'}`} />
      </svg>
      {back === undefined ? null : <span style={{ left: `${100 * (1 - back / (SLOTS - 1))}%` }} className="absolute inset-y-0 w-px -translate-x-1/2 bg-resize-line" />}
    </span>
  );
}
