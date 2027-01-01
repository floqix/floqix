import { CardSection } from '@/components/common/CardSection';
import { MeterBar } from '@/components/common/MeterBar';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import { ColumnWidth72 } from '@/components/performance-monitor/lib/column-width/columnWidth72';
import { ColumnWidth96 } from '@/components/performance-monitor/lib/column-width/columnWidth96';
import { ColumnWidth176 } from '@/components/performance-monitor/lib/column-width/columnWidth176';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { MonitorTones } from '@/components/performance-monitor/lib/tone/monitorTones';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import { FigureFormat } from '@/lib/figureFormat';
import type { Interaction } from '@/lib/interfaces/Interaction';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';

// The colour of each length of time a key took (see PerformanceStats.KEY_THRESHOLDS_MS): green
// under 50ms, then amber, orange and red.
const RANGE_TONES = [MeterTones.SUCCESS, MeterTones.CAUTION, MeterTones.WARNING, MeterTones.DESTRUCTIVE];
const [FAST, SLOW, SLOWER] = PerformanceStats.KEY_THRESHOLDS_MS;
const RANGE_LABELS = [`Under ${FAST} ms`, `${FAST}–${SLOW} ms`, `${SLOW}–${SLOWER} ms`, `${SLOWER} ms or more`];

// The parts of a slow key's time (see Interaction), each with its colour in the bar and
// what it means when it's most of the time.
const PARTS = [
  {
    key: 'inputDelay',
    label: 'Input delay',
    tone: MeterTones.CAUTION,
    most: 'Most of it was input delay: the page was busy with other work when you pressed the key. Long animation frames, below, shows that work.',
  },
  {
    key: 'processingDuration',
    label: 'Processing duration',
    tone: MeterTones.ACCENT_BLUE,
    most: "Most of it was processing: the app's code for the key, with the renders it set off. React renders, below, shows which parts rendered.",
  },
  {
    key: 'presentationDelay',
    label: 'Presentation delay',
    tone: MeterTones.PASSIVE,
    most: 'Most of it was presentation delay: style, layout and paint, and whatever else ran before the next frame. The more DOM elements the page has, the longer style and layout take.',
  },
] as const;

// A dot before a figure in a legend, 6px across, filled with its part's colour in the
// bar (see MeterTone).
const DOT = 'size-1.5 shrink-0 rounded-full';

// The Typing section of the Performance page: how long the keys you pressed took to
// show on the screen, since the page loaded or you last cleared it (measures), as you
// feel lag when typing: how many keys took how long, in a bar from quick to slow; the
// median and the 95th percentile; what the slow keys' time went on, on average, input
// delay, processing and presentation delay (see Interaction), and which of them took most
// of it; the latest slow keys and clicks, each with what rendered or ran while you waited
// for it, parts of the app named by partName (see RendersSection); and how many clicks
// were slow. now is the time of the reading, as performance.now() has it.
//
// The browser reports only what took 16ms or more, so the rest count as under 50ms, and
// the median as under 16ms when more than half went unreported.
interface TypingSectionProps {
  measures: PageMeasures;
  now: number;
  partName: (id: string) => string;
}

export function TypingSection({ measures, now, partName }: TypingSectionProps) {
  const summary = PerformanceStats.keySummary(measures.keys, measures.interactions);
  const slowKeys = measures.interactions.filter((each) => each.kind === 'key' && each.ms >= PerformanceStats.KEY_THRESHOLDS_MS[0]);
  const times = PerformanceStats.averageTimes(slowKeys);
  const most = PARTS.reduce((top, part) => (times[part.key] > times[top.key] ? part : top));
  const slowClicks = measures.interactions.filter((each) => each.kind === 'click' && each.ms >= PerformanceStats.KEY_THRESHOLDS_MS[0]);
  const slowestClick = Math.max(0, ...slowClicks.map((each) => each.ms));
  const latest = measures.interactions
    .filter((each) => each.ms >= PerformanceStats.KEY_THRESHOLDS_MS[0])
    .toSorted((a, b) => b.at - a.at)
    .slice(0, 8);

  // What rendered while you waited for a key, the longest first, or else the code that
  // ran longest in the long animation frames then.
  function whatRan(each: Interaction) {
    const parts = PerformanceStats.rendersBetween(measures.renders, each.at, each.at + each.ms).slice(0, 3);
    if (parts.length) return parts.map((part) => `${partName(part.id)} ${FigureFormat.ms(part.ms)}`).join(', ');
    const script = PerformanceStats.scriptsBetween(measures.frames, each.at, each.at + each.ms)[0];
    return script ? `${script.source} ${FigureFormat.ms(script.ms)}` : '—';
  }

  const columns: MonitorColumn<Interaction>[] = [
    {
      header: 'When',
      width: new ColumnWidth96(),
      cell: (each) => (
        <>
          {each.kind === 'key' ? 'Key' : 'Click'}
          <span className="block text-muted-foreground">{FigureFormat.ago(each.at, now)}</span>
        </>
      ),
    },
    { header: 'Took', width: new ColumnWidth72(), cell: (each) => <span className={`font-medium ${MonitorTones.keyTime(each.ms).textClass}`}>{FigureFormat.ms(each.ms)}</span> },
    {
      header: 'Input delay, processing, presentation',
      width: new ColumnWidth176(),
      cell: (each) => [each.inputDelay, each.processingDuration, each.presentationDelay].map((ms) => FigureFormat.ms(ms)).join(' · '),
    },
    { header: 'Rendered or ran meanwhile', cell: (each) => <span className="text-muted-foreground">{whatRan(each)}</span> },
  ];

  if (!measures.interactionsMeasured) {
    return (
      <CardSection title="Typing">
        <MonitorRow label="This page's browser doesn't time keys." />
      </CardSection>
    );
  }

  return (
    <CardSection
      title="Typing"
      description="How long each key you pressed took to show on the screen. Under 50 ms feels immediate; from 100 ms you feel the lag."
    >
      {summary.keys === 0 ? (
        <MonitorRow label="No keys pressed yet" detail="Type in a chat, then come back here to see how long the keys took." />
      ) : (
        <>
          <div className="flex flex-col gap-3 px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-label text-foreground">{FigureFormat.count(summary.keys)} keys pressed</span>
              <span className="text-small text-muted-foreground">
                slowest <span className={MonitorTones.keyTime(summary.slowest).textClass}>{FigureFormat.ms(summary.slowest)}</span>
              </span>
            </div>
            <MeterBar parts={summary.counts.map((count, index) => ({ value: count, tone: RANGE_TONES[index] }))} total={summary.keys} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-small tabular-nums text-muted-foreground">
              {summary.counts.map((count, index) => (
                <span key={RANGE_LABELS[index]} className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className={`${DOT} ${RANGE_TONES[index].fillClass}`} />
                  {RANGE_LABELS[index]} <span className="text-foreground">{FigureFormat.percent((100 * count) / summary.keys)}</span>
                </span>
              ))}
            </div>
          </div>
          <MonitorRow label="Median" detail="Half of the keys took this long or less." tone={MonitorTones.keyTime(summary.median)}>
            {summary.median === undefined ? 'under 16 ms' : FigureFormat.ms(summary.median)}
          </MonitorRow>
          <MonitorRow label="95th percentile" detail="5% of the keys took this long or longer." tone={MonitorTones.keyTime(summary.p95)}>
            {summary.p95 === undefined ? 'under 16 ms' : FigureFormat.ms(summary.p95)}
          </MonitorRow>
          {times.count > 0 && (
            <div className="flex flex-col gap-3 px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-label text-foreground">Where a slow key's time went</span>
                <span className="text-small text-muted-foreground">
                  {FigureFormat.count(times.count)} {times.count === 1 ? 'key' : 'keys'} of {PerformanceStats.KEY_THRESHOLDS_MS[0]} ms or more, {FigureFormat.ms(times.ms)} on average
                </span>
              </div>
              <MeterBar
                parts={PARTS.map((part) => ({ value: times[part.key], tone: part.tone }))}
                total={times.inputDelay + times.processingDuration + times.presentationDelay}
              />
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-small tabular-nums text-muted-foreground">
                {PARTS.map((part) => (
                  <span key={part.key} className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className={`${DOT} ${part.tone.fillClass}`} />
                    {part.label} <span className="text-foreground">{FigureFormat.ms(times[part.key])}</span>
                  </span>
                ))}
              </div>
              <p className="text-control text-pretty text-muted-foreground">{most.most}</p>
            </div>
          )}
        </>
      )}
      {latest.length > 0 && (
        <MonitorTable label="The latest slow keys and clicks" columns={columns} rows={latest} rowKey={(each) => String(each.id)} />
      )}
      {measures.clicks > 0 && (
        <MonitorRow
          label="Clicks"
          detail={`${FigureFormat.count(slowClicks.length)} of ${FigureFormat.count(measures.clicks)} took ${PerformanceStats.KEY_THRESHOLDS_MS[0]} ms or more to show.`}
          tone={MonitorTones.keyTime(slowestClick)}
        >
          {slowClicks.length ? `slowest ${FigureFormat.ms(slowestClick)}` : 'all quick'}
        </MonitorRow>
      )}
    </CardSection>
  );
}
