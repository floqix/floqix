import type { ReactNode } from 'react';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';
import { TaskTurns, type TaskTurn } from '@/pages/task-pickup-review/lib/taskTurns';
import { ToDoName } from './ToDoName';

// What each section says after its name: how a task gets there, or what it needs.
const NOTES = new Map<TaskTurn, ReactNode>([
  [
    TaskTurns.NOT_STARTED,
    <>
      Set one to <ToDoName /> and Claude starts on it
    </>,
  ],
  [TaskTurns.WITH_CLAUDE, 'Each in a session of its own'],
  [TaskTurns.WAITING_ON_YOU, 'To unblock, answer or review'],
]);

// The heading over a section of option D's table (turn), across every column, drawn as the
// one over a group in the app's (see GroupHeadingRow): an icon, the section's name and how
// many tasks are in it (count), and then, in light grey, what brings a task there, on a line
// of its own where there's no room beside.
interface TurnHeadingRowProps {
  turn: TaskTurn;
  count: number;
}

export function TurnHeadingRow({ turn, count }: TurnHeadingRowProps) {
  const note = NOTES.get(turn);

  return (
    <tr className="text-small text-muted-foreground">
      <td className="pt-4 pb-1">
        <span className="flex justify-center">
          <StatusIcon status={turn.icon} />
        </span>
      </td>
      <td colSpan={TaskColumns.SPAN - 1} className="pt-4 pb-1 pl-1.5">
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="font-medium">{turn.label}</span>
          <span className="font-medium text-passive tabular-nums">{count}</span>
          {note && <span className="text-passive">{note}</span>}
        </span>
      </td>
    </tr>
  );
}
