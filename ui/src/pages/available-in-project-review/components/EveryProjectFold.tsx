import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { AvailableWords } from '../lib/availableWords';
import type { DemoTask } from '../lib/demoTask';
import type { AvailableItem } from '../lib/interfaces/AvailableItem';

// What every project has where the task's runs (items), folded away under a quiet line that
// says how many of each kind there are, as the Skills page folds away its system skills (see
// SystemSkills): it's the same whichever project you pick, so it doesn't hide what the
// project adds. A click on the line unfolds children under it, or what its parent draws
// there, and another folds them away again (open, said through onOpenChange).
//
// Its look: a line 24px tall in 12px medium grey, 4px after the 14px chevron that turns
// over 150ms, which darkens as you point at it.
interface EveryProjectFoldProps {
  task: DemoTask;
  items: AvailableItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: ReactNode;
}

export function EveryProjectFold({ task, items, open, onOpenChange, children }: EveryProjectFoldProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="-ml-1 flex min-h-6 w-fit max-w-full cursor-pointer items-center gap-1 rounded-md px-1 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {AvailableWords.everyProject(task, items)}
      </button>
      {open && children}
    </>
  );
}
