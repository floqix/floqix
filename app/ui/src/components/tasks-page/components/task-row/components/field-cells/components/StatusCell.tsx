import { useEffect, useRef } from 'react';
import { ChevronDown, Play } from '@mynaui/icons-react';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { StatusMenu } from '@/components/tasks-page/components/StatusMenu';
import type { Task } from '@/lib/bridge';
import { TaskStatuses } from '@/lib/task-status/taskStatuses';
import { TaskFields } from '@/lib/taskFields';
import { ToDoNote } from '@/lib/toDoNote';

// The Status cell of a task's row (task): the task's status, which a click changes from a
// menu (StatusMenu), whose To do says what Claude does then (toDoNote, see ToDoNote). While
// the task has no status, it holds Start in its place, as the user picked from a design
// review: a split button that sets the task to To do, so Claude starts on it, with an arrow
// at its end that opens the menu. Both report the status through onChange.
//
// Start goes once the task has a status, and the status once it has none, and with it the
// button that has the focus, so the focus goes on to the one that opens the menu in its
// place.
//
// Its look: a 14px icon, then 12px text, which hides where the column has no room for both.
// Start is a light grey button 24px tall, with a hairline before its 20px arrow, and its
// play icon is in line with the other rows' status icons. Its grey is a tint, which darkens
// with the row's own, so it stands out from a row you point at or select.
interface StatusCellProps {
  task: Task;
  toDoNote: string;
  onChange: (status: string) => void;
}

export function StatusCell({ task, toDoNote, onChange }: StatusCellProps) {
  const displayId = TaskFields.displayId(task);
  const status = TaskStatuses.of(task.status);
  const starts = task.status === 'none';
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  // Whether what you just did takes the button with the focus away.
  const losesFocus = useRef(false);

  // Once the menu that was open has gone too, as it would take the focus back until then.
  useEffect(() => {
    if (losesFocus.current) menuButtonRef.current?.focus();
    losesFocus.current = false;
  }, [starts]);

  function handleStatusChange(picked: string) {
    losesFocus.current = (picked === 'none') !== starts;
    onChange(picked);
  }

  function handleStart() {
    handleStatusChange('todo');
  }

  return (
    <div className="@container">
      {starts ? (
        <span className="flex h-6 w-fit items-center rounded-md bg-interactive-hover">
          <button
            type="button"
            aria-label={`Start ${displayId}`}
            title={ToDoNote.startTooltip(toDoNote)}
            onClick={handleStart}
            className="flex h-6 cursor-pointer items-center gap-1.5 rounded-l-md pr-2 pl-1.5 text-small text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
          >
            <Play size={16} aria-hidden="true" className="-mx-px shrink-0" />
            <span className="@max-[5.25rem]:hidden">Start</span>
          </button>
          <span aria-hidden="true" className="h-3.5 w-px bg-border" />
          <StatusMenu
            ref={menuButtonRef}
            label={`Status of ${displayId}: ${status.label}`}
            status={task.status}
            toDoNote={toDoNote}
            look="split"
            onChange={handleStatusChange}
          >
            <ChevronDown size={12} aria-hidden="true" />
          </StatusMenu>
        </span>
      ) : (
        <StatusMenu
          ref={menuButtonRef}
          label={`Status of ${displayId}: ${status.label}`}
          status={task.status}
          toDoNote={toDoNote}
          look="cell"
          onChange={handleStatusChange}
        >
          <StatusIcon status={status} />
          <span className="truncate @max-[4.5rem]:hidden">{status.label}</span>
        </StatusMenu>
      )}
    </div>
  );
}
