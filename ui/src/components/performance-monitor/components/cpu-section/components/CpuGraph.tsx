import { PerformanceStats } from '@/components/performance-monitor/performanceStats';

// The graph's size in its own units. It's drawn as wide as its card, so only the shape
// counts.
const WIDTH = 600;
const HEIGHT = 56;

// The top of a graph, in percent: the first of 10, 25, 50 and 100 that clears every
// value, so a quiet computer still draws a shape, which the label on the top line keeps
// from reading as a busy one.
function ceilingOf(values: number[]) {
  const peak = Math.max(0, ...values);
  return [10, 25, 50].find((step) => peak <= step) ?? 100;
}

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
  const ceiling = ceilingOf([...values, value]);
  const step = WIDTH / Math.max(1, slots - 1);
  const first = WIDTH - step * (values.length - 1);
  const points = values.map((each, index) => {
    const y = HEIGHT - (Math.min(ceiling, Math.max(0, each)) / ceiling) * HEIGHT;
    return `${(first + index * step).toFixed(1)},${y.toFixed(1)}`;
  });
  const area = points.length > 1 ? [...points, `${WIDTH},${HEIGHT}`, `${first.toFixed(1)},${HEIGHT}`].join(' ') : '';

  return (
    <div className="rounded-md bg-card py-1">
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="min-w-0 truncate text-small font-medium text-muted-foreground">{title}</h3>
          <span className="shrink-0 text-subtitle font-medium tabular-nums text-foreground">{PerformanceStats.formatPercent(value)}</span>
        </div>
        <div className="relative">
          <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-16 w-full overflow-visible">
            {[0, HEIGHT / 2].map((y) => (
              <line key={y} x1={0} x2={WIDTH} y1={y} y2={y} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-meter-track" />
            ))}
            {area && <polygon points={area} className={fill} />}
            {points.length > 1 && (
              <path d={`M${points.join(' L')}`} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className={`fill-none ${line}`} />
            )}
          </svg>
          <span aria-hidden="true" className="absolute top-0 left-0 -translate-y-1/2 bg-card pr-1.5 text-micro tabular-nums text-passive">
            {PerformanceStats.formatPercent(ceiling)}
          </span>
        </div>
      </div>
    </div>
  );
}
