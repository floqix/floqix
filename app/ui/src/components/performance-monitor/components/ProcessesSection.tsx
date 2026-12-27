import { CardSection } from '@/components/common/CardSection';
import { MeterBar } from '@/components/common/MeterBar';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import { ColumnWidth64 } from '@/components/performance-monitor/lib/column-width/columnWidth64';
import { ColumnWidth80 } from '@/components/performance-monitor/lib/column-width/columnWidth80';
import { ColumnWidth96 } from '@/components/performance-monitor/lib/column-width/columnWidth96';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import type { ProcessRow } from '@/components/performance-monitor/lib/interfaces/ProcessRow';
import { ProcessRows } from '../lib/processRows';
import type { PerformanceReading } from '@/lib/bridge';
import { FigureFormat } from '@/lib/figureFormat';

// The Processes section of the Performance page: each of the app's processes in the
// latest reading (latest), the main process, the page and the GPU first and the rest by
// the memory they hold, then each claude the app started, with everything still running
// under it, the one that holds the most memory first (see ProcessRows.processRows),
// with how busy each was over the last two seconds, as a share of the whole system,
// and its memory, in figures and in a bar against the largest. The app's in all is at the
// end of the heading's line.
interface ProcessesSectionProps {
  latest: PerformanceReading;
}

export function ProcessesSection({ latest }: ProcessesSectionProps) {
  const rows = ProcessRows.processRows(latest);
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
    { header: 'CPU', width: new ColumnWidth64(), cell: (row) => FigureFormat.percent(row.cpu) },
    { header: 'Memory', width: new ColumnWidth80(), cell: (row) => <span className="font-medium">{FigureFormat.bytes(row.memory)}</span> },
    {
      header: 'Share',
      width: new ColumnWidth96(),
      cell: (row) => (
        <div className="flex h-4 items-center">
          <MeterBar parts={[{ value: row.memory, tone: MeterTones.PASSIVE }]} total={largest} size={MeterSizes.SMALL} />
        </div>
      ),
    },
  ];

  return (
    <CardSection
      title="Processes"
      description="The app's own processes, and each claude it started with all of its child processes: how busy each was over the last 2 s, as a share of the whole system, and the memory it holds."
      action={
        <span className="text-small tabular-nums text-muted-foreground">
          {FigureFormat.percent(ProcessRows.appCpu(latest))} CPU · {FigureFormat.bytes(memory)}
        </span>
      }
    >
      <MonitorTable label="The app's processes" columns={columns} rows={rows} rowKey={(row) => row.key} />
    </CardSection>
  );
}
