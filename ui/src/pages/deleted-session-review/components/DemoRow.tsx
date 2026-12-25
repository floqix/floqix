import { useEffect, useRef, type ComponentType } from 'react';
import type { MynaIconsProps } from '@mynaui/icons-react';
import { FieldCells } from '@/components/tasks-page/components/task-row/components/field-cells/FieldCells';
import { OpenSessionButton } from '@/components/tasks-page/components/task-row/components/open-session-button/OpenSessionButton';
import { TaskMenu } from '@/components/tasks-page/components/task-row/components/TaskMenu';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import { ToDoNote } from '@/lib/toDoNote';
import { DemoTasks } from '../lib/demoTasks';
import type { DeletedSessionCellProps } from '../lib/interfaces/DeletedSessionCellProps';

// A task's row as the Tasks page draws it (see TaskRow), without selecting or dragging it,
// whose Session cell is the option's (Cell) once the task's session is deleted. What would
// leave the page is told to onNote instead, in words.
interface DemoRowProps {
  demo: DemoTasks;
  task: Task;
  Cell: ComponentType<DeletedSessionCellProps>;
  Icon: ComponentType<MynaIconsProps>;
  onNote: (note: string) => void;
}

export function DemoRow({ demo, task, Cell, Icon, onNote }: DemoRowProps) {
  const displayId = TaskFields.displayId(task);
  const session = demo.sessionOf(task);
  const cellRef = useRef<HTMLSpanElement>(null);
  // Whether the cell's own menu just started the task, which takes its button away.
  const startedInCell = useRef(false);

  // The focus goes on to Open, which takes the place of the button that had it.
  useEffect(() => {
    if (startedInCell.current) cellRef.current?.querySelector('button')?.focus();
    startedInCell.current = false;
  }, [session]);

  function handleChange(ids: number[], changes: Partial<Omit<Task, 'id'>>) {
    demo.change(ids, changes);
    onNote(changes.status === 'todo' ? `Claude is working on ${displayId}${session ? ' in its session' : ' in a new session'}.` : '');
  }

  function handleStart() {
    startedInCell.current = true;
    handleChange([task.id], { status: 'todo' });
  }

  function handleOpen() {
    onNote(`In the app, this opens ${displayId}'s page.`);
  }

  function handleOpenSession() {
    onNote(`In the app, this opens the session on ${displayId}.`);
  }

  function handleDelete(ids: number[]) {
    demo.deleteTasks(ids);
  }

  return (
    <tr className="h-10 border-b border-divider hover:bg-interactive-hover">
      <td />
      <td className="pl-1.5 @max-2xl:invisible">
        <span className="block truncate text-small text-muted-foreground tabular-nums">{displayId}</span>
      </td>
      <td className="pr-3 pl-1.5">
        <button
          type="button"
          onClick={handleOpen}
          className="block max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
        >
          {task.name}
        </button>
      </td>
      <FieldCells task={task} toDoNote={session ? ToDoNote.of({ ...task, projectId: session.projectId }, session) : ToDoNote.of(task, undefined)} projects={DemoTasks.PROJECTS} onChange={handleChange} />
      <td className="pl-1.5">
        <span ref={cellRef} className="flex">
          {session ? (
            <OpenSessionButton displayId={displayId} session={session} inLine={undefined} onOpen={handleOpenSession} />
          ) : (
            demo.isSessionDeleted(task) && <Cell displayId={displayId} Icon={Icon} onStart={handleStart} />
          )}
        </span>
      </td>
      <td>
        <span className="flex justify-center">
          <TaskMenu task={task} onOpen={handleOpen} onChange={handleChange} onDelete={handleDelete} />
        </span>
      </td>
    </tr>
  );
}
