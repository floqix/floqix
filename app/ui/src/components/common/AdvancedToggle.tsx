import { CollapseChevron } from '@/components/common/CollapseChevron';
import { ChevronTones } from '@/components/common/lib/chevron-tone/chevronTones';

// The row that expands a form's Advanced settings, which most people never need, and collapses
// them again (open), through onToggle: the word in 13px semibold near-black, as the labels of
// the form's fields are, after the app's 14px chevron, which turns over 150ms, in a 32px row
// that tints 4% as you point at it. While they're collapsed over something you've set, such as
// a limit on a project's concurrent sessions, the row says so at its end (summary), in 12px
// grey, truncated where it's long, so what's hidden is never a surprise.
interface AdvancedToggleProps {
  open: boolean;
  summary?: string;
  onToggle: () => void;
}

export function AdvancedToggle({ open, summary, onToggle }: AdvancedToggleProps) {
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
      <CollapseChevron open={open} tone={ChevronTones.MUTED} animated />
      Advanced
      {!open && summary !== undefined && <span className="ml-auto min-w-0 truncate text-small font-normal text-muted-foreground">{summary}</span>}
    </button>
  );
}
