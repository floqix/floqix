import { MonitorRow, type Tone } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { ChannelRow } from '@/components/performance-monitor/lib/interfaces/ChannelRow';
import type { ChannelTraffic, PerformanceReading } from '@/lib/bridge';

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
  { header: 'A second', width: 80, cell: (row) => formatRate(row.perSecond) },
  { header: 'In all', width: 72, cell: (row) => PerformanceStats.formatCount(row.count) },
  { header: 'Busy', width: 72, cell: (row) => <span className="font-medium">{PerformanceStats.formatMs(row.busyMs)}</span> },
  { header: 'To answer', width: 96, cell: (row) => (row.direction === 'request' ? PerformanceStats.formatMs(row.answerMs) : '—') },
];

// How late the event loop runs, for all but its slowest 1%, reads (see Tone): a frame's
// time, 16ms, is worth a look, and from 50ms a key that waits on the main process shows
// late.
function toneOf(ms: number): Tone {
  if (ms >= 50) return 'bad';
  return ms >= 16 ? 'warn' : 'normal';
}

// The Main process section of the Performance page: the process that runs Node, which
// saves the sessions, runs claude and answers the page. How late its event loop ran its
// work over the last two seconds, at worst and for all but the slowest 1% (latest, the
// latest reading), and its memory; and the messages between the page and it on each
// channel since the page loaded or you last cleared it (from trafficStart), how many
// there were a second between the reading before (previous) and the latest, and its
// time on each, busy and until it answered, the busiest first.
interface MainProcessSectionProps {
  latest: PerformanceReading;
  previous: PerformanceReading | undefined;
  trafficStart: ChannelTraffic[];
}

export function MainProcessSection({ latest, previous, trafficStart }: MainProcessSectionProps) {
  const delay = latest.main.delay;
  const seconds = previous ? (latest.at - previous.at) / 1_000 : 0;
  const rows = PerformanceStats.channelRows(trafficStart, previous?.traffic ?? latest.traffic, latest.traffic, seconds);

  return (
    <MonitorSection
      title="Main process"
      description="It runs Node: it saves the sessions, runs claude and answers the page. While it's busy, whatever the page asks of it waits."
    >
      <MonitorRow
        label="Event loop delay"
        detail={
          delay
            ? `How late it ran its work over the last ${Math.round(seconds) || 2} s, for all but the slowest 1%. At worst ${PerformanceStats.formatMs(delay.max)}.`
            : 'How late it ran its work. Measuring…'
        }
        tone={delay ? toneOf(delay.p99) : 'normal'}
      >
        {delay ? PerformanceStats.formatMs(delay.p99) : '—'}
      </MonitorRow>
      <MonitorRow label="Memory" detail={`Node's heap in use, of what it has set aside. ${PerformanceStats.formatBytes(latest.main.rss)} in all.`}>
        {PerformanceStats.formatBytes(latest.main.heapUsed)} of {PerformanceStats.formatBytes(latest.main.heapTotal)}
      </MonitorRow>
      <MonitorTable
        label="Messages between the page and the main process"
        columns={COLUMNS}
        rows={rows}
        rowKey={(row) => `${row.direction} ${row.channel}`}
        empty="No messages between the page and the main process since then."
      />
    </MonitorSection>
  );
}
