import { MeterBar } from '@/components/common/MeterBar';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { ProcessFigure } from '@/pages/performance-tab-review/lib/interfaces/ProcessFigure';

// The processes under the session (processes), claude and everything it runs, in a list,
// the one that takes the most of what it's sorted by (by, CPU or memory) first: each
// process's name and what it was started for, how busy it is, as a share of the whole
// computer, its memory, and a bar of what it's sorted by against the largest.
//
// Its look: 12px text in rows 24px tall, the name in near-black and what it was started
// for after it in grey, cut short to fit; the figures in tabular figures, 48px and 64px
// wide, the one sorted by in near-black and the other grey; a thin bar 48px wide at the
// end, left out where the list is under 320px wide, so the names keep their room.
interface ProcessListProps {
  processes: readonly ProcessFigure[];
  by: 'cpu' | 'memory';
}

export function ProcessList({ processes, by }: ProcessListProps) {
  const sorted = processes.toSorted((first, second) => second[by] - first[by]);
  const largest = Math.max(Number.EPSILON, ...sorted.map((process) => process[by]));

  return (
    <ul aria-label="Processes under this chat" className="@container flex flex-col text-small">
      {sorted.map((process) => (
        <li key={process.key} className="flex h-6 items-center gap-3">
          <span className="min-w-0 flex-1 truncate text-foreground">
            {process.name} <span className="text-muted-foreground">{process.detail}</span>
          </span>
          <span className={`w-12 shrink-0 text-right tabular-nums ${by === 'cpu' ? 'text-foreground' : 'text-muted-foreground'}`}>
            {PerformanceStats.formatPercent(process.cpu)}
          </span>
          <span className={`w-16 shrink-0 text-right tabular-nums ${by === 'memory' ? 'text-foreground' : 'text-muted-foreground'}`}>
            {PerformanceStats.formatBytes(process.memory)}
          </span>
          <span className="w-12 shrink-0 @max-xs:hidden">
            <MeterBar parts={[{ value: process[by], tone: 'passive' }]} total={largest} thin />
          </span>
        </li>
      ))}
    </ul>
  );
}
