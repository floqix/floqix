import { useState } from 'react';
import { X } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { PriorityMenu } from '@/pages/tasks-dashboard-review/components/PriorityMenu';
import { ProjectMenu } from '@/pages/tasks-dashboard-review/components/ProjectMenu';
import { StatusMenu } from '@/pages/tasks-dashboard-review/components/StatusMenu';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';

// The bar that comes up while tasks in option A's table are selected (count), as Jira's
// list and NN/g's guidelines for bulk actions put one: how many are selected, then Status,
// Priority and Project, each a menu whose pick changes every selected task (onChange),
// Delete, which asks first and then deletes them (onDelete), and an ✕ that clears the
// selection (onClear).
//
// Its look: a white bar floating 16px over the page's foot, in its middle, with a card's
// hairline, 10px corners and a soft shadow; the count in 12px medium near-black, then the
// menus and Delete as quiet buttons, 4px apart.
interface BulkBarProps {
  count: number;
  onChange: (changes: Partial<Omit<DemoTask, 'id'>>) => void;
  onDelete: () => void;
  onClear: () => void;
}

export function BulkBar({ count, onChange, onDelete, onClear }: BulkBarProps) {
  const [confirming, setConfirming] = useState(false);
  const tasks = count === 1 ? '1 task' : `${count} tasks`;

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
    <div role="toolbar" aria-label="Selected tasks" className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-[10px] border border-border bg-popover py-1.5 pr-1.5 pl-3 shadow-popover">
      <span className="pr-2 text-small font-medium text-foreground tabular-nums">{count} selected</span>
      <StatusMenu label="Set the status of the selected tasks" status={undefined} look="cell" onChange={(status) => onChange({ status })}>
        Status
      </StatusMenu>
      <PriorityMenu label="Set the priority of the selected tasks" priority={undefined} look="cell" onChange={(priority) => onChange({ priority })}>
        Priority
      </PriorityMenu>
      <ProjectMenu label="Move the selected tasks to a project" projectId={undefined} look="cell" onChange={(projectId) => onChange({ projectId })}>
        Project
      </ProjectMenu>
      <button type="button" onClick={handleDeleteRequest} className={PageButtons.QUIET_SM}>
        Delete
      </button>
      <IconButton label="Clear the selection" tooltip="Clear the selection" onClick={handleClear}>
        <X size={14} aria-hidden="true" />
      </IconButton>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Are you sure you want to delete ${tasks}?`}
        description="This can't be undone."
        confirmLabel="Delete"
        onConfirm={handleConfirm}
      />
    </div>
  );
}
