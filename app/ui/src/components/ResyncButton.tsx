import type { CopyState } from '@/components/skills-page/lib/copy-state/copyState';

// The button that copies yours to one project again (onResync), at the end of its row, on the Skills
// page and on a project's: Resync, or Try again where that failed the last time, by how the copy is
// (state). Screen readers hear what it's for as well, by the name in its row (name), such as the
// project's.
//
// Its look is Reconnect's on the Hosts page: 24px tall, light grey, with 12px medium text.
interface ResyncButtonProps {
  state: CopyState;
  name: string;
  onResync: () => void;
}

export function ResyncButton({ state, name, onResync }: ResyncButtonProps) {
  function handleClick() {
    onResync();
  }

  return (
    <button
      type="button"
      aria-label={`${state.action}: ${name}`}
      onClick={handleClick}
      className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium whitespace-nowrap text-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {state.action}
    </button>
  );
}
