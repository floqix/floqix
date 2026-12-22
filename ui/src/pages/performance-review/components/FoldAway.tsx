import { useState, type ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';

// A heading (title), with a line under it on what it holds (summary), that folds what it
// holds (children) away, folded to start with: a click on the heading opens it, and
// another folds it again.
//
// Its look: as a section's heading on the Performance page (see MonitorSection), 14px
// medium near-black, 16px in, with the grey chevron after it, as the sidebar's headings
// have theirs, and the line in grey 13px text; what it holds comes 12px under them.
interface FoldAwayProps {
  title: string;
  summary?: string;
  children: ReactNode;
}

export function FoldAway({ title, summary, children }: FoldAwayProps) {
  const [open, setOpen] = useState(false);

  function handleClick() {
    setOpen(!open);
  }

  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleClick}
        className="flex cursor-pointer flex-col gap-1 rounded-md px-4 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex h-5 items-center gap-1 text-label font-medium text-foreground">
          {title}
          <CollapseChevron open={open} tone="muted" />
        </span>
        {summary && <span className="text-control text-pretty text-muted-foreground">{summary}</span>}
      </button>
      {open && children}
    </section>
  );
}
