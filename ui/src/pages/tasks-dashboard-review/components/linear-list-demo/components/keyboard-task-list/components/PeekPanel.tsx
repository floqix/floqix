import { Folder, FolderOff, X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// A peek at a task beside option B's list, as Linear's peek and Airtable's expanded
// record show one without leaving the list: its key, its name, its status, priority and
// project, and its whole description, following the row the keyboard is on. Open task
// opens its page (onOpen); the ✕, Space or Escape close it (onClose).
//
// Its look: a white card at the list's right, 300px wide, 12px in from the page's edges,
// with a card's hairline, 10px corners and a soft shadow; the key in 12px light grey, the
// name in the 15px subtitle, the fields in 12px grey with their icons, and the
// description in the 14px body text under a hairline.
interface PeekPanelProps {
  task: DemoTask;
  onOpen: () => void;
  onClose: () => void;
}

export function PeekPanel({ task, onOpen, onClose }: PeekPanelProps) {
  const ProjectIcon = task.projectId === null ? FolderOff : Folder;

  function handleOpen() {
    onOpen();
  }

  function handleClose() {
    onClose();
  }

  return (
    <aside aria-label={`Peek at ${TaskFields.key(task)}`} className="absolute top-3 right-3 bottom-3 z-10 flex w-[300px] flex-col gap-3 overflow-y-auto rounded-[10px] border border-border bg-card p-4 shadow-popover">
      <div className="flex items-center justify-between gap-2">
        <span className="text-small text-passive tabular-nums">{TaskFields.key(task)}</span>
        <IconButton label="Close the peek" tooltip="Close (Space)" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
      <p className="text-subtitle text-foreground">{task.name.trim() || 'New task'}</p>
      <div className="flex flex-col gap-1.5 text-small text-muted-foreground">
        <span className="flex items-center gap-2">
          <StatusIcon status={task.status} />
          {TaskFields.statusLabel(task.status)}
        </span>
        <span className="flex items-center gap-2">
          <PriorityIcon priority={task.priority} />
          {TaskFields.priorityLabel(task.priority)}
        </span>
        <span className="flex items-center gap-2">
          <ProjectIcon size={14} aria-hidden="true" className="shrink-0" />
          {SampleTasks.projectName(task.projectId)}
        </span>
      </div>
      <div className="h-px shrink-0 bg-divider" />
      <p className="text-body text-foreground">{task.description || 'No description.'}</p>
      <div className="mt-auto flex">
        <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
          Open task
        </button>
      </div>
    </aside>
  );
}
