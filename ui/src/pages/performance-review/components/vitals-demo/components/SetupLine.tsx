import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { PageSections } from '@/pages/performance-review/components/PageSections';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import type { Figures } from '@/pages/performance-review/lib/interfaces/Figures';
import { SetupFacts } from '@/pages/performance-review/lib/setupFacts';

// The foot of option A: how the app runs, as of the latest reading in the figures, in a
// line of short facts (see SetupFacts), those that cost speed in near-black after their
// mark, as Lighthouse lists how it ran at the foot of its report. Details opens the
// page's Setup section under it.
//
// Its look: a heading as a section's on the Performance page, with Details at its right
// in 12px medium grey that darkens as you point at it, and the facts in 13px grey under
// it, 12px apart.
interface SetupLineProps {
  figures: Figures;
}

export function SetupLine({ figures }: SetupLineProps) {
  const [open, setOpen] = useState(false);
  const latest = figures.readings.at(-1);
  if (!latest) return null;

  function handleToggle() {
    setOpen(!open);
  }

  return (
    <section aria-label="How it runs" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <div className="flex h-5 items-center justify-between gap-3">
          <h3 className="text-label font-medium text-foreground">How it runs</h3>
          <button
            type="button"
            aria-expanded={open}
            onClick={handleToggle}
            className="flex cursor-pointer items-center gap-1 rounded-md text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Details
            <CollapseChevron open={open} />
          </button>
        </div>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-control text-muted-foreground">
          {SetupFacts.of(latest).map((fact) => (
            <span key={fact.text} className="inline-flex items-center gap-1">
              {fact.rating !== 'fine' && <RatingMark rating={fact.rating} iconOnly />}
              <span className={fact.rating === 'fine' ? '' : 'text-foreground'}>{fact.text}</span>
            </span>
          ))}
        </p>
      </div>
      {open && <PageSections names={['setup']} figures={figures} />}
    </section>
  );
}
