import { METER_FILLS, MeterBar } from '@/components/performance-monitor/components/MeterBar';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import type { Interaction } from '@/lib/interfaces/Interaction';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import type { Figures } from '@/pages/performance-review/lib/interfaces/Figures';
import { PerformanceRatings } from '@/pages/performance-review/lib/performanceRatings';

// The parts of a key's time, in the Typing section's colours (see TypingSection).
const PARTS = [
  { key: 'waiting', label: 'Waiting for the page', tone: 'caution' },
  { key: 'handling', label: 'Handling the key', tone: 'accent-blue' },
  { key: 'drawing', label: 'Drawing it', tone: 'passive' },
] as const;

// The key picked on option D's timeline (interaction): when you pressed it and how long
// it took to show, with its mark; its time in a bar of waiting, handling and drawing,
// with each part's figure; and from the figures, what rendered while it waited, the
// longest first, and the code that ran in the slow frames then.
//
// Its look: a white card with 8px corners, 16px in; the key in 14px near-black with its
// time in medium at the right; the bar as the Typing section's; the parts in 12px grey
// after their dots; and what rendered and ran in 12px, its names grey.
interface KeyDetailProps {
  interaction: Interaction;
  figures: Figures;
}

export function KeyDetail({ interaction, figures }: KeyDetailProps) {
  const { measures, tabs, now } = figures;
  const to = interaction.at + interaction.ms;
  const renders = PerformanceStats.rendersBetween(measures.renders, interaction.at, to)
    .slice(0, 3)
    .map((part) => `${PerformanceStats.partName(part.id, tabs)} ${PerformanceStats.formatMs(part.ms)}`);
  const scripts = PerformanceStats.scriptsBetween(measures.frames, interaction.at, to)
    .slice(0, 3)
    .map((script) => `${script.fn} in ${script.file} ${PerformanceStats.formatMs(script.ms)}`);

  return (
    <div className="flex flex-col gap-3 rounded-md bg-card px-4 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-label text-foreground">The key you pressed {PerformanceStats.formatAgo(interaction.at, now)}</span>
        <span className="inline-flex items-center gap-1.5 text-label font-medium tabular-nums text-foreground">
          {PerformanceStats.formatMs(interaction.ms)}
          <RatingMark rating={PerformanceRatings.rate(interaction.ms, PerformanceRatings.TYPING)} iconOnly />
        </span>
      </div>
      <MeterBar parts={PARTS.map((part) => ({ value: interaction[part.key], tone: part.tone }))} total={interaction.ms} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-small tabular-nums text-muted-foreground">
        {PARTS.map((part) => (
          <span key={part.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${METER_FILLS[part.tone]}`} />
            {part.label} <span className="text-foreground">{PerformanceStats.formatMs(interaction[part.key])}</span>
          </span>
        ))}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-small">
        <dt className="text-muted-foreground">Rendered meanwhile</dt>
        <dd className="text-foreground">{renders.join(', ') || '—'}</dd>
        <dt className="text-muted-foreground">Code that ran then</dt>
        <dd className="font-mono text-foreground">{scripts.join(', ') || '—'}</dd>
      </dl>
    </div>
  );
}
