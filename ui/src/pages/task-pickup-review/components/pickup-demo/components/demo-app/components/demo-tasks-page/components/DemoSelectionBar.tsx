import { Play, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import type { Task } from '@/lib/bridge';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';
import { DemoStatusMenu } from './DemoStatusMenu';

// The bar that comes up while rows of a demo's table are selected, by their tasks' IDs
// (ids), drawn as the app's (see SelectionBar): its status menu says what To do does to all
// of them, and in the option with Start (start), it begins with a Start button, which does
// that. Delete deletes the tasks without asking, as these are only samples (onClear then
// clears the selection, as the ✕ does).
interface DemoSelectionBarProps {
  demo: DemoTasks;
  ids: number[];
  start: boolean;
  onClear: () => void;
}

export function DemoSelectionBar({ demo, ids, start, onClear }: DemoSelectionBarProps) {
  function handleStart() {
    demo.start(ids);
    onClear();
  }

  function handleStatusChange(status: Task['status']) {
    demo.changeTasks(ids, { status });
  }

  function handlePriorityChange(priority: Task['priority']) {
    demo.changeTasks(ids, { priority });
  }

  function handleProjectChange(projectId: number | null) {
    demo.changeTasks(ids, { projectId });
  }

  function handleDelete() {
    demo.deleteTasks(ids);
    onClear();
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
      <span className="pr-2 text-small font-medium whitespace-nowrap text-foreground tabular-nums">{ids.length} selected</span>
      {start && (
        <button type="button" onClick={handleStart} className={PageButtons.SECONDARY_SM}>
          <Play size={16} aria-hidden="true" className="-mx-px" />
          Start
        </button>
      )}
      <DemoStatusMenu label="Set the status of the selected tasks" status={undefined} claude="startsEach" look="cell" onChange={handleStatusChange}>
        Status
      </DemoStatusMenu>
      <PriorityMenu label="Set the priority of the selected tasks" priority={undefined} onChange={handlePriorityChange}>
        Priority
      </PriorityMenu>
      <ProjectMenu label="Move the selected tasks to a project" projects={demo.projects()} projectId={undefined} onChange={handleProjectChange}>
        Project
      </ProjectMenu>
      <button type="button" onClick={handleDelete} className={PageButtons.QUIET_SM}>
        Delete
      </button>
      <IconButton label="Clear selection" tooltip="Clear selection" onClick={handleClear}>
        <X size={14} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
