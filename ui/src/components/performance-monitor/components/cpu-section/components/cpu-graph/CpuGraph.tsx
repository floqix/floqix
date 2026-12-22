import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { GraphLine } from './lib/graphLine';

// The colours of a graph's line and the area under it, by whose CPU it shows (tone):
// the whole computer's in orange, the app's in near-black (see graph-computer and
// graph-app-fill in src/styles/colors.css).
const TONES = {
  computer: { line: 'stroke-graph-computer', fill: 'fill-graph-computer-fill' },
  app: { line: 'stroke-primary', fill: 'fill-graph-app-fill' },
};

// One graph of the CPU section (see CpuSection): its name (title), how busy it is now
// in percent (value), and over the readings so far (values, the oldest first), newest
// at the right edge and slots readings across, so the line grows in from the right. Its
// line and the area under it take the colours of whose CPU it shows (tone, see TONES).
//
// Its look: in a white card, its name in 12px medium grey, the figure at the right in
// 15px medium near-black, and under them, 64px tall, a line 1.5px thick over its filled
// area, with faint lines across at the top and halfway, and the top's value in 10px
// light grey on the top line.
interface CpuGraphProps {
  title: string;
  value: number;
  values: number[];
  slots: number;
  tone: keyof typeof TONES;
}

export function CpuGraph({ title, value, values, slots, tone }: CpuGraphProps) {
  const { line, fill } = TONES[tone];
  const graph = new GraphLine(values, value, slots);
  const path = graph.path();
  const area = graph.area();

  return (
    <div className="rounded-md bg-card py-1">
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="min-w-0 truncate text-small font-medium text-muted-foreground">{title}</h3>
          <span className="shrink-0 text-subtitle font-medium tabular-nums text-foreground">{PerformanceStats.formatPercent(value)}</span>
        </div>
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${GraphLine.WIDTH} ${GraphLine.HEIGHT}`}
            preserveAspectRatio="none"
            className="h-16 w-full overflow-visible"
          >
            {[0, GraphLine.HEIGHT / 2].map((y) => (
              <line key={y} x1={0} x2={GraphLine.WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
            ))}
            {area && <polygon points={area} className={fill} />}
            {path && <path d={path} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className={`fill-none ${line}`} />}
          </svg>
          <span aria-hidden="true" className="absolute top-0 left-0 -translate-y-1/2 bg-card pr-1.5 text-micro tabular-nums text-passive">
            {PerformanceStats.formatPercent(graph.ceiling)}
          </span>
        </div>
      </div>
    </div>
  );
}
