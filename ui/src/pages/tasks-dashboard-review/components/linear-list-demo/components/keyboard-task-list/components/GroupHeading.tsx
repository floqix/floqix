import type { ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';

// A group's heading in option B's list, as Linear's: a band with a chevron that folds the
// group's rows away and brings them back (folded, onToggle), its icon and name (icon,
// label), how many tasks it holds (count), and a + that makes a task in it (onNewTask).
//
// Its look: a 32px band in the sidebar's grey with 8px corners, its words in 12px medium
// near-black, the count in light grey, and the + at its end.
interface GroupHeadingProps {
  icon: ReactNode;
  label: string;
  count: number;
  folded: boolean;
  onToggle: () => void;
  onNewTask: () => void;
}

export function GroupHeading({ icon, label, count, folded, onToggle, onNewTask }: GroupHeadingProps) {
  function handleToggle() {
    onToggle();
  }

  function handleNewTask() {
    onNewTask();
  }

  return (
    <div className="mt-3 flex h-8 items-center gap-2 rounded-lg bg-sidebar pr-1 pl-1.5 text-small font-medium text-foreground first:mt-0">
      <button
        type="button"
        aria-expanded={!folded}
        aria-label={folded ? `Show ${label}` : `Fold ${label}`}
        onClick={handleToggle}
        className="flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground"
      >
        <CollapseChevron open={!folded} animated />
      </button>
      {icon}
      <span className="truncate">{label}</span>
      <span className="text-passive tabular-nums">{count}</span>
      <span className="ml-auto flex">
        <IconButton label={`New task in ${label}`} tooltip="New task" onClick={handleNewTask}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </span>
    </div>
  );
}
