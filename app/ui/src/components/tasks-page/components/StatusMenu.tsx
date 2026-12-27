import type { ReactNode, Ref } from 'react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { FieldMenuLooks } from '@/components/tasks-page/lib/field-menu-look/fieldMenuLooks';
import { TaskStatuses } from '@/lib/task-status/taskStatuses';

// A task's status, picked from a menu (FieldMenu) of No status, To do, In progress,
// Blocked, User input, Review and Done, each with its icon (StatusIcon): status is the one
// picked, as the text a task keeps it as, left out for none, as for several tasks at once,
// and children the button that opens it, a cell, or the arrow at the end of a split button
// where it's split (see FieldMenu). To do is the one that does something, so it says what,
// in a note under its name (toDoNote, see ToDoNote), as the user picked from a design
// review.
interface StatusMenuProps {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  status?: string;
  toDoNote: string;
  split?: boolean;
  onChange: (status: string) => void;
  children: ReactNode;
}

export function StatusMenu({ ref, label, status, toDoNote, split = false, onChange, children }: StatusMenuProps) {
  return (
    <FieldMenu
      ref={ref}
      label={label}
      value={status}
      look={split ? FieldMenuLooks.SPLIT : FieldMenuLooks.CELL}
      options={TaskStatuses.ALL.map((each) => ({
        value: each.text,
        label: each.label,
        icon: <StatusIcon status={each} />,
        note: each.text === 'todo' ? toDoNote : undefined,
      }))}
      onChange={onChange}
    >
      {children}
    </FieldMenu>
  );
}
