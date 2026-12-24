import { CollapseChevron } from '@/components/common/CollapseChevron';
import { SessionLimit } from '@/pages/session-limit-review/lib/sessionLimit';

// The row that folds Advanced's settings away, as they start, and brings them back (open):
// the word in 13px after the app's 14px chevron, which turns over 150ms. It's semibold and
// near-black, as the labels of a popup's fields are, or on a page, medium and grey (quiet),
// so it stays under the name of its project. While it's folded over a limit that's set
// (limit), the row says so at its end, in 12px grey, so what's hidden is never a surprise.
// A click reports through onToggle.
interface AdvancedToggleProps {
  open: boolean;
  limit: number | null;
  quiet?: boolean;
  onToggle: () => void;
}

export function AdvancedToggle({ open, limit, quiet = false, onToggle }: AdvancedToggleProps) {
  function handleClick() {
    onToggle();
  }

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={handleClick}
      className={`-mx-2 flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-control outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover ${quiet ? 'font-medium text-muted-foreground hover:text-foreground' : 'font-semibold text-foreground'}`}
    >
      <CollapseChevron open={open} tone="muted" animated />
      Advanced
      {!open && limit !== null && <span className="ml-auto text-small font-normal text-muted-foreground">{SessionLimit.inWords(limit)}</span>}
    </button>
  );
}
