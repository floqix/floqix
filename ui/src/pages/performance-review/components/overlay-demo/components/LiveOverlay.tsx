import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { METER_FILLS, type MeterTone } from '@/components/performance-monitor/components/MeterBar';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import { PerformanceRatings } from '@/pages/performance-review/lib/performanceRatings';

// The colour of each length of time a key took, as the Typing section colours them (see
// TypingSection): green under 50 ms, then amber, orange and red.
const RANGE_TONES: MeterTone[] = ['success', 'caution', 'warning', 'destructive'];

// The time a bar reaches the top at, in ms: slower keys stop there.
const CEILING_MS = 250;

// Option E's overlay, in the chat's corner while you type: how long your keys take to
// show, as they happen, as stats.js and React Scan show frame times over a page. The
// latest key's time (latest), large, with its mark; the latest keys (recent, the latest
// last, of shown slots) as bars along the bottom, each as tall as its time up to 250 ms,
// in its range's colour, over a dashed line at 100 ms; and how many keys you've typed
// (keys), with the time the slowest 1 in 20 took or longer (slowest), once there are 20.
// Its ✕ closes it (onClose).
//
// Its look: a popover, white with the faint edge and lift of what floats, 12px corners,
// 232px wide, 12px in; Typing in 12px medium grey, the time in the 21px heading style,
// the bars 40px tall, 1px apart, and the line under them in 12px grey.
interface LiveOverlayProps {
  latest: number | undefined;
  recent: number[];
  shown: number;
  keys: number;
  slowest: number | undefined;
  onClose: () => void;
}

export function LiveOverlay({ latest, recent, shown, keys, slowest, onClose }: LiveOverlayProps) {
  const slots = [...Array.from({ length: Math.max(0, shown - recent.length) }, () => undefined), ...recent];

  function handleClose() {
    onClose();
  }

  return (
    <aside aria-label="Typing, live" className="flex w-[232px] flex-col gap-2 rounded-xl border border-border-overlay bg-popover p-3 shadow-popover">
      <div className="flex items-center justify-between gap-2">
        <span className="text-small font-medium text-muted-foreground">Typing, live</span>
        <IconButton label="Close the overlay" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-heading tabular-nums text-foreground">{latest === undefined ? '—' : PerformanceStats.formatMs(latest)}</span>
        {latest !== undefined && <RatingMark rating={PerformanceRatings.rate(latest, PerformanceRatings.TYPING)} />}
      </div>
      <div aria-hidden="true" className="relative flex h-10 items-end gap-px">
        <span className="absolute inset-x-0 border-t border-dashed border-border" style={{ bottom: `${(100 * 100) / CEILING_MS}%` }} />
        {slots.map((ms, index) => (
          <span key={index} className="flex h-full flex-1 items-end">
            {ms !== undefined && (
              <span
                className={`w-full rounded-t-[1px] ${METER_FILLS[RANGE_TONES[PerformanceStats.KEY_THRESHOLDS_MS.filter((threshold) => ms >= threshold).length]]}`}
                style={{ height: `${Math.max(4, (100 * Math.min(ms, CEILING_MS)) / CEILING_MS)}%` }}
              />
            )}
          </span>
        ))}
      </div>
      <p className="text-small tabular-nums text-muted-foreground">
        {keys === 0
          ? 'Type in the chat to time your keys.'
          : `${PerformanceStats.formatCount(keys)} ${keys === 1 ? 'key' : 'keys'}${slowest === undefined ? '' : `; 1 in 20 took ${PerformanceStats.formatMs(slowest)} or more`}`}
      </p>
    </aside>
  );
}
