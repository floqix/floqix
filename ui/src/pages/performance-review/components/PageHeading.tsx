import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';

// The Performance page's heading, as each option draws it, as the page draws its own now
// (see PerformanceMonitor): Performance, with Clear at the right, which does nothing in
// the review, and under them a line on what the page shows (line).
interface PageHeadingProps {
  line: string;
}

export function PageHeading({ line }: PageHeadingProps) {
  return (
    <header className="flex flex-col gap-1 px-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-heading text-foreground">Performance</h2>
        <button type="button" className={DIALOG_BUTTONS_SMALL.secondary}>
          Clear
        </button>
      </div>
      <p className="text-control text-pretty text-muted-foreground">{line}</p>
    </header>
  );
}
