import { SparkPath } from '@/pages/performance-tab-review/lib/sparkPath';

// The colours of a line and the area under it, by whose figures it shows (tone): the
// session's processes in near-black, the whole computer in orange, as the Performance
// page's CPU graphs have them (see CpuGraph).
const TONES = {
  session: { line: 'stroke-primary', fill: 'fill-graph-app-fill' },
  computer: { line: 'stroke-graph-computer', fill: 'fill-graph-computer-fill' },
};

// A word-sized graph of readings (values, the oldest first), the newest at the right edge
// and slots readings across, against a top (ceiling), with no axis or grid: a sparkline,
// read beside the figure it trends. A picture of figures written beside it, so screen
// readers skip it.
//
// Its look: as wide as its box and 24px tall, a 1.5px line over its filled area.
interface SparklineProps {
  values: readonly number[];
  slots: number;
  ceiling: number;
  tone: keyof typeof TONES;
}

export function Sparkline({ values, slots, ceiling, tone }: SparklineProps) {
  const graph = new SparkPath(values, slots, ceiling);
  const area = graph.area();
  const line = graph.line();

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${SparkPath.WIDTH} ${SparkPath.HEIGHT}`} preserveAspectRatio="none" className="h-6 w-full overflow-visible">
      {area && <polygon points={area} className={TONES[tone].fill} />}
      {line && <path d={line} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className={`fill-none ${TONES[tone].line}`} />}
    </svg>
  );
}
