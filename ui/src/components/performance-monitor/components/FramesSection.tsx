import { MonitorRow, type Tone } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';

type Script = ReturnType<typeof PerformanceStats.topScripts>[number];

const COLUMNS: MonitorColumn<Script>[] = [
  {
    header: 'Code',
    cell: (script) => (
      <>
        <span className="font-mono">{script.fn}</span>
        <span className="block font-mono text-muted-foreground">{script.file}</span>
        {script.forcedLayout >= 1 && <span className="block text-muted-foreground">{PerformanceStats.formatMs(script.forcedLayout)} of it working out layout</span>}
      </>
    ),
  },
  { header: 'Called by', width: 160, cell: (script) => <span className="font-mono text-muted-foreground">{script.invoker || '—'}</span> },
  { header: 'Time', width: 72, cell: (script) => <span className="font-medium">{PerformanceStats.formatMs(script.ms)}</span> },
  { header: 'Frames', width: 72, cell: (script) => PerformanceStats.formatCount(script.frames) },
];

// How a share of the time in slow frames reads (see Tone): from 10% the page stutters,
// and from 25% it's busy for much of what you do.
function toneOf(share: number): Tone {
  if (share >= 25) return 'bad';
  return share >= 10 ? 'warn' : 'normal';
}

// The Slow frames section of the Performance page: the frames of the page's since the
// page loaded or you last cleared it (measures) that took more than 50ms, during which
// it couldn't answer a key or a click: their share of the time up to now (a
// performance.now() time), how many there were and the longest, how much of them went
// on drawing, and the code that ran longest in them, with what called it, such as a key's
// listener or a timer, and how many of them it ran in.
interface FramesSectionProps {
  measures: PageMeasures;
  now: number;
}

export function FramesSection({ measures, now }: FramesSectionProps) {
  if (!measures.framesMeasured) {
    return (
      <MonitorSection title="Slow frames">
        <MonitorRow label="This page's browser doesn't report slow frames." />
      </MonitorSection>
    );
  }

  const summary = PerformanceStats.frameSummary(measures.frames, measures.since, now);
  const drawing = measures.frames.reduce((sum, frame) => sum + frame.drawing, 0);
  const scripts = PerformanceStats.topScripts(measures.frames).slice(0, 10);

  return (
    <MonitorSection
      title="Slow frames"
      description="The page runs the app's code and draws it on one thread, so while a frame takes more than 50 ms, your keys and clicks wait for it."
    >
      {summary.count === 0 ? (
        <MonitorRow label="No slow frames" detail="Every frame since then took 50 ms or less." />
      ) : (
        <>
          <MonitorRow
            label="Time in slow frames"
            detail={`${PerformanceStats.formatCount(summary.count)} ${summary.count === 1 ? 'frame' : 'frames'} over 50 ms, the longest ${PerformanceStats.formatMs(summary.longest)}.`}
            tone={toneOf(summary.share)}
          >
            {PerformanceStats.formatPercent(summary.share)} of the time
          </MonitorRow>
          <MonitorRow label="Drawing in them" detail="Style, layout and paint. The rest of their time went on the code below.">
            {PerformanceStats.formatMs(drawing)} of {PerformanceStats.formatMs(summary.ms)}
          </MonitorRow>
          <MonitorTable label="The code that ran longest in slow frames" columns={COLUMNS} rows={scripts} rowKey={(script) => script.source} />
        </>
      )}
    </MonitorSection>
  );
}
