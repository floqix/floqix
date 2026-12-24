import { GraphTop } from '@/pages/session-hardware-review/components/GraphTop';
import { TimeCursor } from '@/pages/session-hardware-review/components/TimeCursor';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { GraphShape } from '@/pages/session-hardware-review/lib/graphShape';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';

// How many readings the graph holds: 5 minutes.
const SLOTS = 150;

// A graph on a part's page: its CPU or its memory (measure) over the last 5 minutes, from
// its history, against a top of its own that fits it, which the words over the graph name,
// with what it takes now, or at the moment pointed at (back and onBackChange; see
// TimeCursor), and the most it took in that time. The line breaks where nothing of it ran.
// The keyboard moves along one graph of a page; the other is only for pointing at
// (pointOnly).
//
// Its look: the name in 12px medium grey, the figure in 15px semibold after it, the peak in
// 11px grey at the right; the graph 72px tall, a grey area under a near-black line 1.5px
// thick, with faint lines at its top and halfway.
interface PartGraphProps {
  measure: keyof Load;
  history: readonly Load[];
  back: number | undefined;
  onBackChange: (back: number | undefined) => void;
  pointOnly?: boolean;
}

export function PartGraph({ measure, history, back, onBackChange, pointOnly = false }: PartGraphProps) {
  const title = measure === 'cpu' ? 'CPU' : 'Memory';
  const peak = Loads.peak(history.slice(-SLOTS));
  const ceiling = measure === 'cpu' ? GraphShape.percentCeiling([peak.cpu]) : GraphShape.memoryCeiling([peak.memory]);
  const shape = new GraphShape(Loads.readings(history, measure), SLOTS, ceiling);
  const figure = LoadWords.orDash(Loads.at(history, back), measure);

  return (
    <section aria-label={title} className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2">
        <h3 className="text-small font-medium text-muted-foreground">{title}</h3>
        <span className="text-subtitle text-foreground tabular-nums">{figure}</span>
        <span className="ml-auto text-caption text-muted-foreground tabular-nums">Peak {LoadWords.of(peak, measure)}</span>
      </div>
      <div className="flex flex-col">
        <GraphTop words={measure === 'cpu' ? `${ceiling}%` : LoadWords.memory({ ...Loads.NOTHING, memory: ceiling })} />
        <TimeCursor label={`${title} over the last 5 minutes`} words={figure} slots={SLOTS} back={back} onBackChange={onBackChange} pointOnly={pointOnly}>
          <svg aria-hidden="true" viewBox={`0 0 ${GraphShape.WIDTH} ${GraphShape.HEIGHT}`} preserveAspectRatio="none" className="h-18 w-full overflow-visible">
            {[0, GraphShape.HEIGHT / 2, GraphShape.HEIGHT].map((y) => (
              <line key={y} x1={0} x2={GraphShape.WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
            ))}
            <path d={shape.area()} className="fill-graph-app-fill" />
            <path d={shape.line()} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary" />
          </svg>
        </TimeCursor>
      </div>
    </section>
  );
}
