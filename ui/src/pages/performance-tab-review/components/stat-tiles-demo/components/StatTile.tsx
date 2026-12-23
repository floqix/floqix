import type { ReactNode } from 'react';
import { TONE_TEXT } from '@/components/performance-monitor/components/MonitorRow';
import type { Tone } from '@/components/performance-monitor/lib/monitorTones';

// A figure on a card of its own, a stat tile: what it measures (label), the figure now
// (figure), in near-black, or in orange or red while it's worth a look or likely a
// problem (tone), a line on what it means (detail), and its trend under them (children),
// such as the last answers' columns or a bar.
//
// Its look: a white card with 8px corners, as the Performance page's graphs have, 12px
// in; the label in 12px medium grey, the figure in 15px medium, as a graph's figure, the
// line in 12px grey, each cut short to its line, and the trend 8px under them.
interface StatTileProps {
  label: string;
  figure: string;
  detail: string;
  tone?: Tone;
  children: ReactNode;
}

export function StatTile({ label, figure, detail, tone = 'normal', children }: StatTileProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-md bg-card px-3 py-2.5">
      <div className="flex min-w-0 flex-col">
        <h4 className="truncate text-small font-medium text-muted-foreground">{label}</h4>
        <p className={`truncate text-subtitle font-medium tabular-nums ${TONE_TEXT[tone]}`}>{figure}</p>
        <p className="truncate text-small text-muted-foreground">{detail}</p>
      </div>
      {children}
    </div>
  );
}
