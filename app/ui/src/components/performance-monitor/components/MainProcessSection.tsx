import { CardSection } from '@/components/common/CardSection';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import { ColumnWidth72 } from '@/components/performance-monitor/lib/column-width/columnWidth72';
import { ColumnWidth96 } from '@/components/performance-monitor/lib/column-width/columnWidth96';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { MonitorTones } from '@/components/performance-monitor/lib/tone/monitorTones';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { ChannelRow } from '@/components/performance-monitor/lib/interfaces/ChannelRow';
import type { ChannelTraffic, PerformanceReading } from '@/lib/bridge';
import { FigureFormat } from '@/lib/figureFormat';

// A rate of messages a second: '0', '0.5', '12'.
function formatRate(perSecond: number) {
  if (perSecond === 0) return '0';
  return perSecond < 10 ? perSecond.toFixed(1) : String(Math.round(perSecond));
}

const COLUMNS: MonitorColumn<ChannelRow>[] = [
  {
    header: 'Channel',
    cell: (row) => (
      <>
        <span className="font-mono break-all">{row.channel}</span>
        <span className="block text-muted-foreground">{row.direction === 'request' ? 'The page asks' : 'The main process tells'}</span>
      </>
    ),
  },
  { header: 'Per second', width: new ColumnWidth96(), cell: (row) => formatRate(row.perSecond) },
  { header: 'Total', width: new ColumnWidth72(), cell: (row) => FigureFormat.count(row.count) },
  { header: 'Busy', width: new ColumnWidth72(), cell: (row) => <span className="font-medium">{FigureFormat.ms(row.busyMs)}</span> },
  { header: 'To answer', width: new ColumnWidth96(), cell: (row) => (row.direction === 'request' ? FigureFormat.ms(row.answerMs) : '—') },
];

// The Main process section of the Performance page: the process that runs Node, which
// saves the sessions, runs claude and answers the page. How late its event loop ran its
// work over the last two seconds, at worst and at the 99th percentile (latest, the latest
// reading), and its memory; and the IPC messages between the page and it on each channel
// since the page loaded or you last cleared it (from trafficStart), how many there were a
// second between the reading before (previous) and the latest, and its time on each, busy
// and until it answered, the busiest first.
interface MainProcessSectionProps {
  latest: PerformanceReading;
  previous?: PerformanceReading;
  trafficStart: ChannelTraffic[];
}

export function MainProcessSection({ latest, previous, trafficStart }: MainProcessSectionProps) {
  const delay = latest.main.delay;
  const seconds = previous ? (latest.at - previous.at) / 1_000 : 0;
  const rows = PerformanceStats.channelRows(trafficStart, previous?.traffic ?? latest.traffic, latest.traffic, seconds);

  return (
    <CardSection
      title="Main process"
      description="It runs Node: it saves the sessions, runs claude and answers the page. While it's busy, whatever the page asks of it waits."
    >
      <MonitorRow
        label="Event loop delay"
        detail={
          delay
            ? `How late it ran its work over the last ${Math.round(seconds) || 2} s, at the 99th percentile. At worst ${FigureFormat.ms(delay.max)}.`
            : 'How late it ran its work. Measuring…'
        }
        tone={delay ? MonitorTones.eventLoopDelay(delay.p99) : MonitorTones.NORMAL}
      >
        {delay ? FigureFormat.ms(delay.p99) : '—'}
      </MonitorRow>
      <MonitorRow label="Memory" detail={`Node's heap in use, of what it has allocated. ${FigureFormat.bytes(latest.main.rss)} in all.`}>
        {FigureFormat.bytes(latest.main.heapUsed)} of {FigureFormat.bytes(latest.main.heapTotal)}
      </MonitorRow>
      <MonitorTable
        label="IPC messages between the page and the main process"
        columns={COLUMNS}
        rows={rows}
        rowKey={(row) => `${row.direction} ${row.channel}`}
        empty="No IPC messages between the page and the main process since then."
      />
    </CardSection>
  );
}
