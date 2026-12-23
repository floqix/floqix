import { Plus } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';

// The sidebar's Tasks heading as every option has it: a click on the word opens the Tasks
// page in the chat's place (onOpenPage), as a click on Skills opens the Skills page, and
// while it's open (selected) the row keeps the 7% tint of a page's row; the chevron after
// the word folds the tasks under it away and brings them back (open, onToggle); and the +
// at its end makes a task (onNewTask).
//
// Its look is the app's heading (see SectionHeading): a 32px row of 14px medium text in
// grey that turns near-black when you point at it, 10px in, with the 14px chevron 8px
// after the word, and pointing at it tints it 4%.
interface TasksHeadingProps {
  open: boolean;
  selected: boolean;
  onOpenPage: () => void;
  onToggle: () => void;
  onNewTask: () => void;
}

export function TasksHeading({ open, selected, onOpenPage, onToggle, onNewTask }: TasksHeadingProps) {
  function handleOpenPage() {
    onOpenPage();
  }

  function handleToggle() {
    onToggle();
  }

  function handleNewTask() {
    onNewTask();
  }

  return (
    <div
      className={[
        'mx-2 mt-2 flex h-8 shrink-0 items-center rounded-lg pr-1 text-label font-medium',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <button type="button" aria-current={selected || undefined} onClick={handleOpenPage} className="flex h-full cursor-pointer items-center pr-1 pl-2.5 outline-none">
        Tasks
      </button>
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Fold the tasks' : 'Show the tasks'}
        onClick={handleToggle}
        className="flex h-full cursor-pointer items-center px-1 outline-none"
      >
        <CollapseChevron open={open} animated />
      </button>
      <span className="ml-auto flex">
        <IconButton label="New task" tooltip="New task" onClick={handleNewTask}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </span>
    </div>
  );
}
