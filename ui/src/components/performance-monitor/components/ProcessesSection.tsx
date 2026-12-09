import { MeterBar } from '@/components/performance-monitor/components/MeterBar';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import type { PerformanceReading, ProcessReading } from '@/lib/bridge';

// The Processes section of the Performance page: each of the app's processes in the
// latest reading (latest), the main process, the page and the GPU first and the rest by
// the memory they hold, with how busy each was over the last two seconds, as a share of
// the whole computer, and its memory, in figures and in a bar against the largest. The
// app's in all is at the end of the heading's line.
interface ProcessesSectionProps {
  latest: PerformanceReading;
}

export function ProcessesSection({ latest }: ProcessesSectionProps) {
  const { cores } = latest.computer;
  const rank = (process: ProcessReading) =>
    process.type === 'Browser' ? 0 : process.pid === latest.page ? 1 : process.type === 'GPU' ? 2 : 3;
  const processes = latest.processes.toSorted((a, b) => rank(a) - rank(b) || b.memory - a.memory);
  const largest = Math.max(1, ...processes.map((process) => process.memory));
  const memory = processes.reduce((sum, process) => sum + process.memory, 0);

  const columns: MonitorColumn<ProcessReading>[] = [
    {
      header: 'Process',
      cell: (process) => (
        <>
          {PerformanceStats.processName(process, latest.page)}
          <span className="block text-muted-foreground">PID {process.pid}</span>
        </>
      ),
    },
    { header: 'CPU', width: 64, cell: (process) => PerformanceStats.formatPercent(process.cpu / Math.max(1, cores)) },
    { header: 'Memory', width: 80, cell: (process) => <span className="font-medium">{PerformanceStats.formatBytes(process.memory)}</span> },
    {
      header: 'Share',
      width: 96,
      cell: (process) => (
        <div className="flex h-4 items-center">
          <MeterBar parts={[{ value: process.memory, tone: 'passive' }]} total={largest} thin />
        </div>
      ),
    },
  ];

  return (
    <MonitorSection
      title="Processes"
      description="The app's own processes, with how busy each was over the last 2 s as a share of the whole computer, and the memory it holds. claude runs in processes of its own, which aren't here."
      action={
        <span className="text-small tabular-nums text-muted-foreground">
          {PerformanceStats.formatPercent(PerformanceStats.appCpu(processes, cores))} CPU · {PerformanceStats.formatBytes(memory)}
        </span>
      }
    >
      <MonitorTable label="The app's processes" columns={columns} rows={processes} rowKey={(process) => String(process.pid)} />
    </MonitorSection>
  );
}
