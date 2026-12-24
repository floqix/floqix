import type { ReactNode } from 'react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';

// A task's status, picked from a menu (FieldMenu) of No status, To do, In progress,
// Blocked, User input, Review and Done, each with its icon (StatusIcon): status is the one
// picked, or undefined for none, as for several tasks at once, and children the button
// that opens it. To do is the one that does something, so it says what, in a note under its
// name (toDoNote, see ToDoNote), as the user picked from a design review.
interface StatusMenuProps {
  label: string;
  status: Task['status'] | undefined;
  toDoNote: string;
  onChange: (status: Task['status']) => void;
  children: ReactNode;
}

export function StatusMenu({ label, status, toDoNote, onChange, children }: StatusMenuProps) {
  return (
    <FieldMenu
      label={label}
      value={status}
      look="cell"
      options={TaskFields.STATUSES.map((each) => ({
        ...each,
        icon: <StatusIcon status={each.value} />,
        note: each.value === 'todo' ? toDoNote : undefined,
      }))}
      onChange={onChange}
    >
      {children}
    </FieldMenu>
  );
}
