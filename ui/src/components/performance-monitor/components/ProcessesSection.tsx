import { MeterBar } from '@/components/performance-monitor/components/MeterBar';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import type { ProcessRow } from '@/components/performance-monitor/lib/interfaces/ProcessRow';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { PerformanceReading } from '@/lib/bridge';

// The Processes section of the Performance page: each of the app's processes in the
// latest reading (latest), the main process, the page and the GPU first and the rest by
// the memory they hold, then each claude the app started, with everything still running
// under it, the one that holds the most memory first (see PerformanceStats.processRows),
// with how busy each was over the last two seconds, as a share of the whole computer,
// and its memory, in figures and in a bar against the largest. The app's in all is at the
// end of the heading's line.
interface ProcessesSectionProps {
  latest: PerformanceReading;
}

export function ProcessesSection({ latest }: ProcessesSectionProps) {
  const rows = PerformanceStats.processRows(latest);
  const largest = Math.max(1, ...rows.map((row) => row.memory));
  const memory = rows.reduce((sum, row) => sum + row.memory, 0);

  const columns: MonitorColumn<ProcessRow>[] = [
    {
      header: 'Process',
      cell: (row) => (
        <>
          {row.name}
          <span className="block text-muted-foreground">{row.detail}</span>
        </>
      ),
    },
    { header: 'CPU', width: 64, cell: (row) => PerformanceStats.formatPercent(row.cpu) },
    { header: 'Memory', width: 80, cell: (row) => <span className="font-medium">{PerformanceStats.formatBytes(row.memory)}</span> },
    {
      header: 'Share',
      width: 96,
      cell: (row) => (
        <div className="flex h-4 items-center">
          <MeterBar parts={[{ value: row.memory, tone: 'passive' }]} total={largest} thin />
        </div>
      ),
    },
  ];

  return (
    <MonitorSection
      title="Processes"
      description="The app's own processes, and each claude it started with everything still running under it: how busy each was over the last 2 s, as a share of the whole computer, and the memory it holds."
      action={
        <span className="text-small tabular-nums text-muted-foreground">
          {PerformanceStats.formatPercent(PerformanceStats.appCpu(latest))} CPU · {PerformanceStats.formatBytes(memory)}
        </span>
      }
    >
      <MonitorTable label="The app's processes" columns={columns} rows={rows} rowKey={(row) => row.key} />
    </MonitorSection>
  );
}
