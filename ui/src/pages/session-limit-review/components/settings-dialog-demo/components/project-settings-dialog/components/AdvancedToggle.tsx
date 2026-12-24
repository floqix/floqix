import { CollapseChevron } from '@/components/common/CollapseChevron';
import { ConcurrencyLimit } from '@/pages/session-limit-review/lib/concurrencyLimit';

// The row that expands Advanced, which starts collapsed in the app, and collapses it again
// (open): the word in 13px semibold near-black, as the labels of the dialog's fields are,
// after the app's 14px chevron, which turns over 150ms. While it's collapsed over a limit
// that's set (limit), the row says so at its end, in 12px grey, so what's hidden is never a
// surprise. A click reports through onToggle.
interface AdvancedToggleProps {
  open: boolean;
  limit: number | null;
  onToggle: () => void;
}

export function AdvancedToggle({ open, limit, onToggle }: AdvancedToggleProps) {
  function handleClick() {
    onToggle();
  }

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={handleClick}
      className="-mx-2 flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-control font-semibold text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <CollapseChevron open={open} tone="muted" animated />
      Advanced
      {!open && limit !== null && <span className="ml-auto text-small font-normal text-muted-foreground">Max {ConcurrencyLimit.inWords(limit)}</span>}
    </button>
  );
}
