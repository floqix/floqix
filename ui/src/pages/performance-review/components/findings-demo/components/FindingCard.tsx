import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { PageSections } from '@/pages/performance-review/components/PageSections';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import type { Figures } from '@/pages/performance-review/lib/interfaces/Figures';
import type { Finding } from '@/pages/performance-review/lib/interfaces/Finding';

// One of option B's findings (finding), in a white card: its mark and title, with what it
// costs at the right, the figures that show it, what to do about it, and Show the
// figures, which opens the page's own sections that hold them (its details) under the
// card, drawn from the figures.
//
// Its look: a white card with 8px corners, 16px in, the title in 14px medium near-black
// after its mark, the cost in 12px grey, the evidence in 13px grey and what to do in 13px
// near-black; Show the figures in 12px medium grey, darkening as you point at it.
interface FindingCardProps {
  finding: Finding;
  figures: Figures;
}

export function FindingCard({ finding, figures }: FindingCardProps) {
  const [open, setOpen] = useState(false);

  function handleToggle() {
    setOpen(!open);
  }

  return (
    <div className="flex flex-col gap-6">
      <article className="flex flex-col gap-1.5 rounded-md bg-card px-4 py-3">
        <div className="flex items-start justify-between gap-4">
          <h4 className="flex items-center gap-2 text-label font-medium text-foreground">
            <RatingMark rating={finding.rating} iconOnly />
            {finding.title}
          </h4>
          {finding.cost && <span className="shrink-0 pt-0.5 text-small tabular-nums text-muted-foreground">{finding.cost}</span>}
        </div>
        <p className="text-control text-pretty text-muted-foreground">{finding.evidence}</p>
        {finding.advice && <p className="text-control text-pretty text-foreground">{finding.advice}</p>}
        <button
          type="button"
          aria-expanded={open}
          onClick={handleToggle}
          className="mt-1 flex w-fit cursor-pointer items-center gap-1 rounded-md text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {open ? 'Hide the figures' : 'Show the figures'}
          <CollapseChevron open={open} />
        </button>
      </article>
      {open && <PageSections names={finding.details} figures={figures} />}
    </div>
  );
}
