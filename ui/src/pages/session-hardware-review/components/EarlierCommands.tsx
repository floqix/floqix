import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { CommandPeaks } from './CommandPeaks';

// The commands an agent ran before (part), folded away in what its row opens: how many
// there are, and, opened, each with how long it ran and the most it took, the newest first
// (see CommandPeaks). It draws nothing for an agent that has none.
//
// Its look: a line of 11px grey after the app's small chevron, with "Peak" over the
// figures once it's open.
interface EarlierCommandsProps {
  part: SessionPart;
}

export function EarlierCommands({ part }: EarlierCommandsProps) {
  const [open, setOpen] = useState(false);
  const commands = SessionParts.earlier(part);
  if (commands.length === 0) return null;

  function handleClick() {
    setOpen(!open);
  }

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={handleClick}
          className="-ml-0.5 flex min-w-0 cursor-pointer items-center gap-1 rounded-xs text-left text-caption text-muted-foreground tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <CollapseChevron open={open} tone="muted" animated />
          {LoadWords.counted(commands.length, 'earlier command')}
        </button>
        {open ? <span className="text-caption text-muted-foreground">Peak</span> : null}
      </div>
      {open ? <CommandPeaks commands={commands} /> : null}
    </div>
  );
}
