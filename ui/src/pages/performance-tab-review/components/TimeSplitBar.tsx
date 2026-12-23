import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';

// The parts of Claude's time, in the order the bar draws them, each with its colour: the
// model in the logo blue, tools in near-black, the ink of the session's CPU graph, as a
// tool's commands are what keep the computer busy, and waiting for you in the amber of a
// tab that needs you. Checked with the dataviz skill's validator: each pair stays apart
// for every kind of colour vision (ΔE 25 and up). Each has its fill for an element and
// for an SVG shape, such as the timeline's strip. Kept whole for Tailwind to find.
export const TIME_PARTS = [
  { key: 'claude', name: 'Claude thinking', fill: 'bg-accent-blue', shapeFill: 'fill-accent-blue' },
  { key: 'tool', name: 'Tools running', fill: 'bg-primary', shapeFill: 'fill-primary' },
  { key: 'wait', name: 'Waiting for you', fill: 'bg-needs-input', shapeFill: 'fill-needs-input' },
] as const;

// Where Claude's time went (claudeSeconds, toolSeconds and waitSeconds), as a bar split
// into its parts, each as wide as its share; and with legend, a line under it naming each
// part, with its time and share, so the colour is never the only sign. Without the
// legend it's a picture of figures written beside it, so screen readers skip it.
//
// Its look: an 8px bar with round ends, or 6px thin, its parts 2px apart, the panel's
// colour between them, and the meter's grey track while there's no time yet; the legend in
// 12px text, each part's name in grey after an 8px dot of its colour, and its time in
// near-black, the parts 12px apart, wrapping in a narrow panel.
interface TimeSplitBarProps {
  claudeSeconds: number;
  toolSeconds: number;
  waitSeconds: number;
  legend?: boolean;
  thin?: boolean;
}

export function TimeSplitBar({ claudeSeconds, toolSeconds, waitSeconds, legend = false, thin = false }: TimeSplitBarProps) {
  const seconds = { claude: claudeSeconds, tool: toolSeconds, wait: waitSeconds };
  const total = claudeSeconds + toolSeconds + waitSeconds;
  const shown = TIME_PARTS.filter((part) => seconds[part.key] > 0);

  return (
    <div className="flex flex-col gap-2">
      <div aria-hidden="true" className={`flex w-full gap-0.5 overflow-hidden rounded-full ${total > 0 ? '' : 'bg-meter-track'} ${thin ? 'h-1.5' : 'h-2'}`}>
        {shown.map((part) => (
          <div
            key={part.key}
            className={`h-full transition-[width] duration-500 motion-reduce:transition-none ${part.fill}`}
            style={{ width: `${total > 0 ? (100 * seconds[part.key]) / total : 0}%` }}
          />
        ))}
      </div>
      {legend && (
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-small">
          {TIME_PARTS.map((part) => (
            <li key={part.key} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${part.fill}`} />
              <span className="text-muted-foreground">{part.name}</span>
              <span className="tabular-nums text-foreground">
                {PerformanceStats.formatSeconds(seconds[part.key])}
                <span className="text-muted-foreground"> · {PerformanceStats.formatPercent(total > 0 ? (100 * seconds[part.key]) / total : 0)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
