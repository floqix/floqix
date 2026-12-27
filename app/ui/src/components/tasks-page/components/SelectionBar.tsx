import { useState } from 'react';
import { Play, X } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import type { Project, Task, TaskDetails } from '@/lib/bridge';

// The bar that comes up while rows of the Tasks page's table are selected (count), as
// Jira's list and NN/g's guidelines for bulk actions put one: how many are selected; Start,
// while any of them has no status, and so has it in its row (startable), which starts those
// (onStart); Status, which says what To do has Claude do with them (toDoNote, see
// ToDoNote), Priority and Project (from projects), each a menu whose pick changes every
// selected task (onChange); Delete, which asks first and then deletes them (onDelete); and
// an ✕ that clears the selection (onClear).
//
// Its look: a white bar floating 16px over the page's foot, in its middle, with a card's
// hairline, 10px corners and a soft shadow; the count in 12px medium near-black, then Start
// in light grey, as in the rows, and the menus and Delete as quiet buttons, 4px apart.
interface SelectionBarProps {
  count: number;
  startable: boolean;
  toDoNote: string;
  projects: Project[];
  onStart: () => void;
  onChange: (changes: Partial<TaskDetails>) => void;
  onDelete: () => void;
  onClear: () => void;
}

export function SelectionBar({ count, startable, toDoNote, projects, onStart, onChange, onDelete, onClear }: SelectionBarProps) {
  const [confirming, setConfirming] = useState(false);

  function handleStart() {
    onStart();
  }

  function handleStatusChange(status: Task['status']) {
    onChange({ status });
  }

  function handlePriorityChange(priority: Task['priority']) {
    onChange({ priority });
  }

  function handleProjectChange(projectId: number | null) {
    onChange({ projectId });
  }

  function handleDeleteRequest() {
    setConfirming(true);
  }

  function handleConfirm() {
    setConfirming(false);
    onDelete();
  }

  function handleClear() {
    onClear();
  }

  return (
    <div
      role="toolbar"
      aria-label="Selected tasks"
      className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-[10px] border border-border bg-popover py-1.5 pr-1.5 pl-3 shadow-popover"
    >
      <span className="pr-2 text-small font-medium whitespace-nowrap text-foreground tabular-nums">{count} selected</span>
      {startable && (
        <button
          type="button"
          title="Sets those with no status to To do, and Claude starts on each in its own session"
          onClick={handleStart}
          className={PageButtons.SECONDARY_SM}
        >
          <Play size={16} aria-hidden="true" className="-mx-px" />
          Start
        </button>
      )}
      <StatusMenu label="Set the status of the selected tasks" status={undefined} toDoNote={toDoNote} look="cell" onChange={handleStatusChange}>
        Status
      </StatusMenu>
      <PriorityMenu label="Set the priority of the selected tasks" priority={undefined} onChange={handlePriorityChange}>
        Priority
      </PriorityMenu>
      <ProjectMenu label="Move the selected tasks to a project" projects={projects} projectId={undefined} onChange={handleProjectChange}>
        Project
      </ProjectMenu>
      <button type="button" onClick={handleDeleteRequest} className={PageButtons.QUIET_SM}>
        Delete
      </button>
      <IconButton label="Clear selection" tooltip="Clear selection" onClick={handleClear}>
        <X size={14} aria-hidden="true" />
      </IconButton>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={count === 1 ? 'Are you sure you want to delete this task?' : `Are you sure you want to delete these ${count} tasks?`}
        description="This can't be undone."
        confirmLabel="Delete"
        onConfirm={handleConfirm}
      />
    </div>
  );
}
