import { METER_FILLS, MeterBar, type MeterTone } from '@/components/performance-monitor/components/MeterBar';
import { MonitorRow, TONE_TEXT, type Tone } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { Interaction } from '@/lib/interfaces/Interaction';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';

// The colour of each length of time a key took (see PerformanceStats.KEY_THRESHOLDS_MS): green
// under 50ms, then amber, orange and red.
const RANGE_TONES: MeterTone[] = ['success', 'caution', 'warning', 'destructive'];
const [FAST, SLOW, SLOWER] = PerformanceStats.KEY_THRESHOLDS_MS;
const RANGE_LABELS = [`Under ${FAST} ms`, `${FAST}–${SLOW} ms`, `${SLOW}–${SLOWER} ms`, `${SLOWER} ms or more`];

// The parts of a slow key's time (see Interaction), each with its colour in the bar and
// what it means when it's most of the time.
const PARTS = [
  {
    key: 'waiting',
    label: 'Waiting for the page',
    tone: 'caution',
    most: 'Most of it went on waiting: the page was busy with other work when you pressed the key. Slow frames, below, shows that work.',
  },
  {
    key: 'handling',
    label: 'Handling the key',
    tone: 'accent-blue',
    most: "Most of it went on handling the key: the app's code for it, with the renders it set off. React renders, below, shows which parts rendered.",
  },
  {
    key: 'drawing',
    label: 'Drawing it',
    tone: 'passive',
    most: 'Most of it went on drawing it: style, layout and paint, and whatever else ran before the next frame. The more elements the page has, the longer style and layout take.',
  },
] as const;

// A dot before a figure in a legend, 6px across, filled with its part's colour in the
// bar (see METER_FILLS).
const DOT = 'size-1.5 shrink-0 rounded-full';

// How a time to show a key or a click reads (see Tone): fine under 50ms, worth a look
// under 100ms, and the lag you feel from there.
function toneOf(ms: number | null): Tone {
  if (ms === null || ms < PerformanceStats.KEY_THRESHOLDS_MS[0]) return 'normal';
  return ms < PerformanceStats.KEY_THRESHOLDS_MS[1] ? 'warn' : 'bad';
}

// The Typing section of the Performance page: how long the keys you pressed took to
// show on the screen, since the page loaded or you last cleared it (measures), as you
// feel lag when typing: how many keys took how long, in a bar from quick to slow; the
// typical key and the slowest 1 in 20; what the slow keys' time went on, on average,
// waiting, handling and drawing (see Interaction), and which of them took most of it;
// the latest slow keys and clicks, each with what rendered or ran while you waited for
// it, parts of the app named by partName (see RendersSection); and how many clicks were
// slow. now is the time of the reading, as performance.now() has it.
//
// The browser reports only what took 16ms or more, so the rest count as under 50ms, and
// the typical key as under 16ms when more than half went unreported.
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
  // ran longest in the slow frames then.
  function whatRan(each: Interaction) {
    const parts = PerformanceStats.rendersBetween(measures.renders, each.at, each.at + each.ms).slice(0, 3);
    if (parts.length) return parts.map((part) => `${partName(part.id)} ${PerformanceStats.formatMs(part.ms)}`).join(', ');
    const script = PerformanceStats.scriptsBetween(measures.frames, each.at, each.at + each.ms)[0];
    return script ? `${script.source} ${PerformanceStats.formatMs(script.ms)}` : '—';
  }

  const columns: MonitorColumn<Interaction>[] = [
    {
      header: 'When',
      width: 96,
      cell: (each) => (
        <>
          {each.kind === 'key' ? 'Key' : 'Click'}
          <span className="block text-muted-foreground">{PerformanceStats.formatAgo(each.at, now)}</span>
        </>
      ),
    },
    { header: 'Took', width: 72, cell: (each) => <span className={`font-medium ${TONE_TEXT[toneOf(each.ms)]}`}>{PerformanceStats.formatMs(each.ms)}</span> },
    {
      header: 'Waiting, handling, drawing',
      width: 176,
      cell: (each) => [each.waiting, each.handling, each.drawing].map((ms) => PerformanceStats.formatMs(ms)).join(' · '),
    },
    { header: 'Rendered or ran meanwhile', cell: (each) => <span className="text-muted-foreground">{whatRan(each)}</span> },
  ];

  if (!measures.interactionsMeasured) {
    return (
      <MonitorSection title="Typing">
        <MonitorRow label="This page's browser doesn't time keys." />
      </MonitorSection>
    );
  }

  return (
    <MonitorSection
      title="Typing"
      description="How long each key you pressed took to show on the screen. Under 50 ms feels immediate; from 100 ms you feel the lag."
    >
      {summary.keys === 0 ? (
        <MonitorRow label="No keys pressed yet" detail="Type in a chat, then come back here to see how long the keys took." />
      ) : (
        <>
          <div className="flex flex-col gap-3 px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-label text-foreground">{PerformanceStats.formatCount(summary.keys)} keys pressed</span>
              <span className="text-small text-muted-foreground">
                slowest <span className={TONE_TEXT[toneOf(summary.slowest)]}>{PerformanceStats.formatMs(summary.slowest)}</span>
              </span>
            </div>
            <MeterBar parts={summary.counts.map((count, index) => ({ value: count, tone: RANGE_TONES[index] }))} total={summary.keys} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-small tabular-nums text-muted-foreground">
              {summary.counts.map((count, index) => (
                <span key={RANGE_LABELS[index]} className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className={`${DOT} ${METER_FILLS[RANGE_TONES[index]]}`} />
                  {RANGE_LABELS[index]} <span className="text-foreground">{PerformanceStats.formatPercent((100 * count) / summary.keys)}</span>
                </span>
              ))}
            </div>
          </div>
          <MonitorRow label="A typical key" detail="Half of the keys took this long or less." tone={toneOf(summary.median)}>
            {summary.median === null ? 'under 16 ms' : PerformanceStats.formatMs(summary.median)}
          </MonitorRow>
          <MonitorRow label="The slowest 1 in 20" detail="5% of the keys took this long or longer." tone={toneOf(summary.p95)}>
            {summary.p95 === null ? 'under 16 ms' : PerformanceStats.formatMs(summary.p95)}
          </MonitorRow>
          {times.count > 0 && (
            <div className="flex flex-col gap-3 px-4 py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-label text-foreground">Where a slow key's time went</span>
                <span className="text-small text-muted-foreground">
                  {PerformanceStats.formatCount(times.count)} {times.count === 1 ? 'key' : 'keys'} of {PerformanceStats.KEY_THRESHOLDS_MS[0]} ms or more, {PerformanceStats.formatMs(times.ms)} on average
                </span>
              </div>
              <MeterBar
                parts={PARTS.map((part) => ({ value: times[part.key], tone: part.tone }))}
                total={times.waiting + times.handling + times.drawing}
              />
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-small tabular-nums text-muted-foreground">
                {PARTS.map((part) => (
                  <span key={part.key} className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className={`${DOT} ${METER_FILLS[part.tone]}`} />
                    {part.label} <span className="text-foreground">{PerformanceStats.formatMs(times[part.key])}</span>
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
          detail={`${PerformanceStats.formatCount(slowClicks.length)} of ${PerformanceStats.formatCount(measures.clicks)} took ${PerformanceStats.KEY_THRESHOLDS_MS[0]} ms or more to show.`}
          tone={toneOf(slowestClick)}
        >
          {slowClicks.length ? `slowest ${PerformanceStats.formatMs(slowestClick)}` : 'all quick'}
        </MonitorRow>
      )}
    </MonitorSection>
  );
}
