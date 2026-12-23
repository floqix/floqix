import { SparkPath } from '@/pages/performance-tab-review/lib/sparkPath';

// The colours of the graph's line and the area under it, by whose figures it shows
// (tone), as the Performance page's CPU graphs have them (see CpuGraph): the session's
// processes in near-black, the whole computer in orange.
const TONES = {
  session: { line: 'stroke-primary', fill: 'fill-graph-app-fill' },
  computer: { line: 'stroke-graph-computer', fill: 'fill-graph-computer-fill' },
};

// A graph of a figure over the readings so far (values, the oldest first), drawn as the
// Performance page's CPU graphs are (see CpuGraph), for figures that aren't percentages
// too: its name (title), the figure now (figure), and the line, newest at the right edge
// and slots readings across, against a top (ceiling), which the label on its top line
// names (ceilingLabel).
//
// Its look: in a white card, its name in 12px medium grey, the figure at the right in
// 15px medium near-black, and under them, 64px tall, a line 1.5px thick over its filled
// area, with faint lines across at the top and halfway, and the top's value in 10px
// light grey on the top line.
interface LiveGraphProps {
  title: string;
  figure: string;
  values: readonly number[];
  slots: number;
  ceiling: number;
  ceilingLabel: string;
  tone: keyof typeof TONES;
}

export function LiveGraph({ title, figure, values, slots, ceiling, ceilingLabel, tone }: LiveGraphProps) {
  const graph = new SparkPath(values, slots, ceiling);
  const area = graph.area();
  const line = graph.line();

  return (
    <div className="rounded-md bg-card py-1">
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <h4 className="min-w-0 truncate text-small font-medium text-muted-foreground">{title}</h4>
          <span className="shrink-0 text-subtitle font-medium tabular-nums text-foreground">{figure}</span>
        </div>
        <div className="relative">
          <svg aria-hidden="true" viewBox={`0 0 ${SparkPath.WIDTH} ${SparkPath.HEIGHT}`} preserveAspectRatio="none" className="h-16 w-full overflow-visible">
            {[0, SparkPath.HEIGHT / 2].map((y) => (
              <line key={y} x1={0} x2={SparkPath.WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
            ))}
            {area && <polygon points={area} className={TONES[tone].fill} />}
            {line && <path d={line} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className={`fill-none ${TONES[tone].line}`} />}
          </svg>
          <span aria-hidden="true" className="absolute top-0 left-0 -translate-y-1/2 bg-card pr-1.5 text-micro tabular-nums text-passive">
            {ceilingLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
