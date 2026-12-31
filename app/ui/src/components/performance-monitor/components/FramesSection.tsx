import { CardSection } from '@/components/common/CardSection';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import { ColumnWidth72 } from '@/components/performance-monitor/lib/column-width/columnWidth72';
import { ColumnWidth160 } from '@/components/performance-monitor/lib/column-width/columnWidth160';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import type { ScriptSummary } from '@/components/performance-monitor/lib/interfaces/ScriptSummary';
import { MonitorTones } from '@/components/performance-monitor/lib/tone/monitorTones';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { FigureFormat } from '@/lib/figureFormat';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';

const COLUMNS: MonitorColumn<ScriptSummary>[] = [
  {
    header: 'Code',
    cell: (script) => (
      <>
        <span className="font-mono">{script.fn}</span>
        <span className="block font-mono text-muted-foreground">{script.file}</span>
        {script.forcedLayout >= 1 && <span className="block text-muted-foreground">{FigureFormat.ms(script.forcedLayout)} of it forced style and layout</span>}
      </>
    ),
  },
  { header: 'Called by', width: new ColumnWidth160(), cell: (script) => <span className="font-mono text-muted-foreground">{script.invoker || '—'}</span> },
  { header: 'Time', width: new ColumnWidth72(), cell: (script) => <span className="font-medium">{FigureFormat.ms(script.ms)}</span> },
  { header: 'Frames', width: new ColumnWidth72(), cell: (script) => FigureFormat.count(script.frames) },
];

// The Long animation frames section of the Performance page: the frames of the page's
// since the page loaded or you last cleared it (measures) that took more than 50ms,
// during which it couldn't respond to a key or a click: their share of the time up to now
// (a performance.now() time), how many there were and the longest, how much of them went
// on style, layout and paint, and the code that ran longest in them, with what called it,
// such as a key's listener or a timer, and how many of them it ran in.
interface FramesSectionProps {
  measures: PageMeasures;
  now: number;
}

export function FramesSection({ measures, now }: FramesSectionProps) {
  if (!measures.framesMeasured) {
    return (
      <CardSection title="Long animation frames">
        <MonitorRow label="This page's browser doesn't report long animation frames." />
      </CardSection>
    );
  }

  const summary = PerformanceStats.frameSummary(measures.frames, measures.since, now);
  const drawing = measures.frames.reduce((sum, frame) => sum + frame.drawing, 0);
  const scripts = PerformanceStats.topScripts(measures.frames).slice(0, 10);

  return (
    <CardSection
      title="Long animation frames"
      description="The page runs the app's code and draws it on one thread, so while a frame takes more than 50 ms, your keys and clicks wait for it."
    >
      {summary.count === 0 ? (
        <MonitorRow label="No long animation frames" detail="Every frame since then took 50 ms or less." />
      ) : (
        <>
          <MonitorRow
            label="Time in long animation frames"
            detail={`${FigureFormat.count(summary.count)} ${summary.count === 1 ? 'frame' : 'frames'} over 50 ms, the longest ${FigureFormat.ms(summary.longest)}.`}
            tone={MonitorTones.longFrameShare(summary.share)}
          >
            {FigureFormat.percent(summary.share)} of the time
          </MonitorRow>
          <MonitorRow label="Style, layout and paint in them" detail="The rest of their time went on the code below.">
            {FigureFormat.ms(drawing)} of {FigureFormat.ms(summary.ms)}
          </MonitorRow>
          <MonitorTable label="The code that ran longest in long animation frames" columns={COLUMNS} rows={scripts} rowKey={(script) => script.source} />
        </>
      )}
    </CardSection>
  );
}
