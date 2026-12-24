import { Folder, FolderOff } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { Checkbox } from '@/components/common/Checkbox';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { PriorityMenu } from '@/components/tasks-page/components/PriorityMenu';
import { ProjectMenu } from '@/components/tasks-page/components/ProjectMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskMenu } from '@/components/tasks-page/components/task-row/components/TaskMenu';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';
import type { PickupOption } from '@/pages/task-pickup-review/lib/interfaces/PickupOption';
import { DemoStatusMenu } from './DemoStatusMenu';
import { SessionCell } from './SessionCell';
import { StartButton } from './StartButton';
import { StartCell } from './StartCell';

// A task's row in a demo's table (task), drawn as the app's (see TaskRow), with what the
// review adds: its status menu says what To do does, and the row lights up as Claude picks
// the task up (ArrivalGlow), with its session in the sidebar. In place of the day the task
// was created is its session (SessionCell), as the review of that column recommends. Then,
// in an option with Start (option), a task that Claude hasn't started on has it in place of
// No status (StartButton) or in its empty Session cell (StartCell).
//
// Its look: the app's, but where the table is narrow, it gives up what the review isn't
// about, so that the names, the status and the session keep their words: the ID and the
// priority's word, then the project, the priority and the ⋮ (see DemoTasksPage).
interface DemoTaskRowProps {
  demo: DemoTasks;
  task: Task;
  option: PickupOption;
  selected: boolean;
  onSelect: (selected: boolean) => void;
}

export function DemoTaskRow({ demo, task, option, selected, onSelect }: DemoTaskRowProps) {
  const displayId = TaskFields.displayId(task);
  const projects = demo.projects();
  const projectName = TaskFields.projectName(task.projectId, projects);
  const ProjectIcon = task.projectId === null ? FolderOff : Folder;
  const statusLabel = TaskFields.statusLabel(task.status);
  const priorityLabel = TaskFields.priorityLabel(task.priority);
  const session = demo.sessionOf(task.id);
  const glowId = demo.rowGlow(task.id);

  function handleCheckedChange(state: boolean | 'indeterminate') {
    onSelect(state === true);
  }

  function handleOpen() {
    demo.showTask(task.id);
  }

  function handleOpenSession() {
    if (session) demo.showSession(session.id);
  }

  function handleStart() {
    demo.start([task.id]);
  }

  function handleProjectChange(projectId: number | null) {
    demo.changeTasks([task.id], { projectId });
  }

  function handleStatusChange(status: Task['status']) {
    demo.changeTasks([task.id], { status });
  }

  function handlePriorityChange(priority: Task['priority']) {
    demo.changeTasks([task.id], { priority });
  }

  function handleDelete() {
    demo.deleteTasks([task.id]);
  }

  function handleGlowEnd() {
    if (glowId !== undefined) demo.endGlow(glowId);
  }

  return (
    <tr
      className={[
        'group/row h-10 border-b border-divider',
        glowId === undefined ? '' : 'relative',
        selected ? 'bg-interactive-active' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <td>
        {glowId !== undefined && <ArrivalGlow key={glowId} onEnd={handleGlowEnd} />}
        <span className={`flex justify-center ${selected ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${displayId}`} />
        </span>
      </td>
      <td className="pl-1.5 @max-2xl:invisible">
        <span className="block truncate text-small text-muted-foreground tabular-nums">{displayId}</span>
      </td>
      <td className="pr-2 pl-1.5">
        <button
          type="button"
          onClick={handleOpen}
          className="block max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
        >
          {task.name.trim() || 'New task'}
        </button>
      </td>
      <td className="@max-md:invisible">
        <ProjectMenu label={`Project of ${displayId}: ${projectName}`} projects={projects} projectId={task.projectId} onChange={handleProjectChange}>
          <ProjectIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="truncate">{projectName}</span>
        </ProjectMenu>
      </td>
      <td>
        {option.start === 'status' && task.status === 'none' && !session ? (
          <StartButton task={task} onStart={handleStart} onStatusChange={handleStatusChange} />
        ) : (
          <DemoStatusMenu
            label={`Status of ${displayId}: ${statusLabel}`}
            status={task.status}
            claude={session ? 'resumes' : 'starts'}
            look="cell"
            onChange={handleStatusChange}
          >
            <StatusIcon status={task.status} />
            <span className="truncate">{statusLabel}</span>
          </DemoStatusMenu>
        )}
      </td>
      <td className="@max-md:invisible">
        <PriorityMenu label={`Priority of ${displayId}: ${priorityLabel}`} priority={task.priority} onChange={handlePriorityChange}>
          <PriorityIcon priority={task.priority} />
          <span className="truncate @max-2xl:hidden">{priorityLabel}</span>
        </PriorityMenu>
      </td>
      <td>
        {session && <SessionCell displayId={displayId} session={session} onOpen={handleOpenSession} />}
        {!session && option.start === 'session' && task.status !== 'done' && <StartCell displayId={displayId} onStart={handleStart} />}
      </td>
      <td className="@max-md:invisible">
        <span className="flex justify-center">
          <TaskMenu task={task} onEdit={handleOpen} onStatusChange={handleStatusChange} onDelete={handleDelete} />
        </span>
      </td>
    </tr>
  );
}
