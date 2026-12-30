import type { MouseEvent } from 'react';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { FocusAfterResync } from '../lib/focusAfterResync';

// The button that resyncs one project's copy (copy), at the end of its line: Resync, or Try again
// where the last one failed. Screen readers hear which project it's for. It looks as Reconnect
// does on the Hosts page: 24px tall, light grey, with 12px medium text.
interface ResyncOneButtonProps {
  copy: SkillCopy;
  onResync: () => void;
}

export function ResyncOneButton({ copy, onResync }: ResyncOneButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onResync();
    FocusAfterResync.keep(event.currentTarget);
  }

  return (
    <button
      type="button"
      aria-label={`${copy.state.action}: ${copy.project.name}`}
      onClick={handleClick}
      className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {copy.state.action}
    </button>
  );
}
