import type { ReactNode } from 'react';
import type { ToneTextClasses } from '@/components/performance-monitor/lib/interfaces/ToneTextClasses';
import type { Tone } from '@/components/performance-monitor/lib/monitorTones';

// The colour of a figure on the Performance page by how it reads (see Tone, which
// MonitorTones works out). Tailwind only finds class names written out in full, so
// don't build them.
export const TONE_TEXT: ToneTextClasses = {
  normal: 'text-foreground',
  warn: 'text-warning',
  bad: 'text-destructive',
};

// A row in a section's card on the Performance page (see CardSection): what it
// measures (label), with a line under it on what that means (detail), and on the right,
// its figure (children), in near-black, or in orange or red when it's worth a look or
// likely slows the app (tone).
//
// Its look: 16px in and 10px above and below, the label in 14px near-black on a 20px
// line, the line under it in grey 13px text, and the figure, at most 60% of the row's
// width, at its right end.
interface MonitorRowProps {
  label: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
  children?: ReactNode;
}

export function MonitorRow({ label, detail, tone = 'normal', children }: MonitorRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="text-label text-foreground">{label}</div>
        {detail && <div className="mt-0.5 text-control text-pretty text-muted-foreground">{detail}</div>}
      </div>
      {children !== undefined && (
        <div className={`max-w-[60%] shrink-0 text-right text-label tabular-nums ${TONE_TEXT[tone]}`}>{children}</div>
      )}
    </div>
  );
}
