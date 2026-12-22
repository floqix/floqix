import { useState } from 'react';
import { METER_FILLS } from '@/components/performance-monitor/components/MeterBar';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import { CoveredTime } from '@/pages/performance-review/lib/coveredTime';
import type { Figures } from '@/pages/performance-review/lib/interfaces/Figures';
import type { TimelineBucket } from '@/pages/performance-review/lib/interfaces/TimelineBucket';
import { KeyTimeline } from '@/pages/performance-review/lib/keyTimeline';

// The parts of a key's time, from the bottom of its bar, in the Typing section's colours
// (see TypingSection).
const PARTS = [
  { key: 'waiting', label: 'Waiting for the page', fill: METER_FILLS.caution },
  { key: 'handling', label: 'Handling the key', fill: METER_FILLS['accent-blue'] },
  { key: 'drawing', label: 'Drawing it', fill: METER_FILLS.passive },
] as const;

// The times the keys' row has dashed lines at, in ms.
const LINES_MS = [50, 100];

// Where the time axis is labelled, as shares of its width.
const TICKS = [0, 0.25, 0.5, 0.75, 1];

// Option D's chart of the time since Clear, ten seconds to a column (buckets, see
// KeyTimeline), in four rows over one time axis, as Chrome's DevTools stack their tracks:
// - Keys: a bar for the slowest key in each column, as tall as its time, up to 250 ms,
//   split from the bottom into waiting, handling and drawing, with dashed lines at 50 and
//   100 ms. Pointing at a bar says what it was, in a tooltip over it; a click picks it
//   (onSelect), and the one picked (selected) has a near-black dot under it.
// - Other chat: when another chat was working, as grey bands with its name.
// - Slow frames: the time frames over 50 ms took in each column, as grey bars.
// - App's CPU: its share of the computer, as a near-black line, as the CPU section draws
//   the app's.
// Under them, the time, from when the figures start at the left to now at the right.
//
// Its look: a white card with 8px corners, 16px in, the legend in 12px grey at its top,
// the rows' names in 10px grey in a 72px column at their left.
interface TimelineChartProps {
  figures: Figures;
  buckets: TimelineBucket[];
  selected: number;
  onSelect: (index: number) => void;
}

export function TimelineChart({ figures, buckets, selected, onSelect }: TimelineChartProps) {
  const [pointed, setPointed] = useState<number | null>(null);
  const { since } = figures.measures;
  const minutes = CoveredTime.minutes(figures);
  const working = figures.tabs.find((tab) => tab.working)?.title ?? 'Another chat';
  const shown = pointed === null ? undefined : buckets[pointed]?.slowest;

  function handleSelect(index: number) {
    onSelect(index);
  }

  function handlePoint(index: number) {
    setPointed(index);
  }

  function handleLeave() {
    setPointed(null);
  }

  return (
    <div className="flex flex-col gap-4 rounded-md bg-card px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-muted-foreground">
        {PARTS.map((part) => (
          <span key={part.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${part.fill}`} />
            {part.label}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-[72px_1fr] gap-x-3 gap-y-2">
        <span className="text-micro text-muted-foreground">Keys</span>
        <div className="relative h-32" onPointerLeave={handleLeave}>
          {LINES_MS.map((ms) => (
            <span
              key={ms}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-border"
              style={{ bottom: `${100 * KeyTimeline.heightOf(ms, KeyTimeline.KEYS_CEILING_MS)}%` }}
            >
              <span className="absolute right-0 bottom-0 text-micro tabular-nums text-passive">{ms} ms</span>
            </span>
          ))}
          <div className="absolute inset-0 flex items-end gap-px">
            {buckets.map((bucket, index) => {
              const key = bucket.slowest;
              if (!key) return <span key={bucket.from} className="flex-1" />;
              return (
                <button
                  key={bucket.from}
                  type="button"
                  aria-label={`A key ${PerformanceStats.formatAgo(key.at, figures.now)}, ${PerformanceStats.formatMs(key.ms)}`}
                  aria-pressed={index === selected}
                  onClick={() => handleSelect(index)}
                  onPointerEnter={() => handlePoint(index)}
                  onFocus={() => handlePoint(index)}
                  onBlur={handleLeave}
                  className="relative flex h-full flex-1 cursor-pointer flex-col-reverse outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                >
                  <span className="flex w-full flex-col-reverse" style={{ height: `${100 * KeyTimeline.heightOf(key.ms, KeyTimeline.KEYS_CEILING_MS)}%` }}>
                    {PARTS.map((part) => (
                      <span key={part.key} className={`w-full ${part.fill}`} style={{ height: `${(100 * key[part.key]) / key.ms}%` }} />
                    ))}
                  </span>
                  {index === selected && <span aria-hidden="true" className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground" />}
                </button>
              );
            })}
          </div>
          {shown && pointed !== null && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 z-10 w-max -translate-x-1/2 -translate-y-[calc(100%+6px)] rounded-md border border-border-overlay bg-popover px-2.5 py-1.5 text-small tabular-nums text-foreground shadow-popover"
              style={{ left: `${(100 * (pointed + 0.5)) / buckets.length}%` }}
            >
              <span className="font-medium">{PerformanceStats.formatMs(shown.ms)}</span>, a key {PerformanceStats.formatAgo(shown.at, figures.now)}
              <span className="block text-muted-foreground">
                {PARTS.map((part) => `${part.key} ${PerformanceStats.formatMs(shown[part.key])}`).join(' · ')}
              </span>
            </div>
          )}
        </div>

        <span className="self-center text-micro text-muted-foreground">Other chat</span>
        <div className="relative mt-2 h-5">
          {figures.otherChatWorking.map((span) => {
            const place = KeyTimeline.placeOf(span, since, figures.now);
            return (
              <span
                key={span.from}
                className="absolute inset-y-0 flex items-center overflow-hidden rounded-sm bg-secondary px-1.5 text-micro whitespace-nowrap text-muted-foreground"
                style={{ left: `${100 * place.left}%`, width: `${100 * place.width}%` }}
              >
                {working} working
              </span>
            );
          })}
        </div>

        <span className="self-center text-micro text-muted-foreground">Slow frames</span>
        <div aria-hidden="true" className="flex h-6 items-end gap-px">
          {buckets.map((bucket) => (
            <span
              key={bucket.from}
              className="flex-1 bg-passive"
              style={{ height: `${100 * KeyTimeline.heightOf(bucket.frameMs, KeyTimeline.FRAMES_CEILING_MS)}%` }}
            />
          ))}
        </div>

        <span className="self-center text-micro text-muted-foreground">App's CPU</span>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${KeyTimeline.CPU_WIDTH} ${KeyTimeline.CPU_HEIGHT}`}
          preserveAspectRatio="none"
          className="h-8 w-full overflow-visible"
        >
          <polyline points={KeyTimeline.cpuLine(buckets)} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary" />
        </svg>

        <span />
        <div aria-hidden="true" className="relative h-4 text-micro tabular-nums text-passive">
          {TICKS.map((share) => {
            const ago = Math.round(minutes * (1 - share));
            const align = share === 0 ? 'left-0' : share === 1 ? 'right-0' : '-translate-x-1/2';
            return (
              <span key={share} className={`absolute top-0 whitespace-nowrap ${align}`} style={share > 0 && share < 1 ? { left: `${100 * share}%` } : undefined}>
                {ago === 0 ? 'now' : `${ago} min ago`}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
