import type { ProjectCopy } from '@/components/skills-page/lib/ProjectCopy';
import { SyncWords } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/syncWords';

// The button that copies yours to one project again (copy, onResync), at the end of its row: Resync,
// or Try again where that failed the last time. Screen readers hear which project it's for, and
// which host that's on.
//
// Its look is Reconnect's on the Hosts page: 24px tall, light grey, with 12px medium text.
interface ResyncButtonProps {
  copy: ProjectCopy;
  onResync: () => void;
}

export function ResyncButton({ copy, onResync }: ResyncButtonProps) {
  function handleClick() {
    onResync();
  }

  return (
    <button
      type="button"
      aria-label={SyncWords.resyncOne(copy)}
      onClick={handleClick}
      className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium whitespace-nowrap text-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {copy.state.action}
    </button>
  );
}
