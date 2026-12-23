import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { TONE_TEXT } from '@/components/performance-monitor/components/MonitorRow';
import type { Tone } from '@/components/performance-monitor/lib/monitorTones';

// A row of option B's list: what it measures (label), its trend (chart), such as a
// sparkline, and its figure now (figure), in near-black, or orange or red while it's worth
// a look or likely a problem (tone). The row is a button that opens what's under it
// (children) in place, below it, and closes it again, through onToggle; whether it's open
// (open) shows in its chevron, and screen readers hear it.
//
// Its look: a 32px line with 8px corners and the 4% tint while pointed at or reached with
// the keyboard, as a commit's line in the Artifacts tab has; the chevron in grey, turning
// over 150ms; the label in 13px near-black; the trend up to 96px wide, right-aligned,
// giving way before the label does, so a narrow panel loses its oldest answers first; the
// figure 80px wide, in 13px medium, at the right. What it opens sits under it, 32px in,
// so it lines up with the label.
interface VitalRowProps {
  label: string;
  figure: string;
  tone?: Tone;
  chart: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function VitalRow({ label, figure, tone = 'normal', chart, open, onToggle, children }: VitalRowProps) {
  function handleClick() {
    onToggle();
  }

  return (
    <li className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleClick}
        className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg pr-3 pl-2 text-left outline-none transition-colors duration-150 hover:bg-interactive-hover focus-visible:bg-interactive-hover motion-reduce:transition-none"
      >
        <CollapseChevron open={open} tone="muted" animated />
        <span className="min-w-0 shrink truncate text-control text-foreground">{label}</span>
        <span className="flex min-w-0 flex-1 items-center justify-end overflow-hidden">
          <span className="flex w-24 min-w-0 items-center justify-end">{chart}</span>
        </span>
        <span className={`w-20 shrink-0 text-right text-control font-medium tabular-nums ${TONE_TEXT[tone]}`}>{figure}</span>
      </button>
      {open && <div className="flex flex-col gap-3 pt-1 pr-3 pb-4 pl-8">{children}</div>}
    </li>
  );
}
