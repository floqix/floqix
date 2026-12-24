import { CollapseChevron } from '@/components/common/CollapseChevron';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';

// The row that expands Advanced in a project's settings, and collapses it again (open),
// through onToggle: the word in 13px semibold near-black, as the labels of the dialog's
// fields are, after the app's 14px chevron, which turns over 150ms, in a 32px row that tints
// 4% as you point at it. While it's collapsed over a limit on the project's concurrent
// sessions (limit), the row says so at its end, in 12px grey, so what's hidden is never a
// surprise.
interface AdvancedToggleProps {
  open: boolean;
  limit: number | undefined;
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
      {!open && limit !== undefined && <span className="ml-auto text-small font-normal text-muted-foreground">Max {ConcurrencyLimitWords.sessions(limit)}</span>}
    </button>
  );
}
