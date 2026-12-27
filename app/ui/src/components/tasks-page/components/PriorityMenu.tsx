import type { ReactNode } from 'react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { FieldMenuLooks } from '@/components/tasks-page/lib/field-menu-look/fieldMenuLooks';
import { TaskPriorities } from '@/lib/task-priority/taskPriorities';

// A task's priority, picked from a menu (FieldMenu) of Urgent, High, Medium, Low and No
// priority, each with its icon (PriorityIcon): priority is the one picked, as the text a
// task keeps it as, left out for none, as for several tasks at once, and children the
// button that opens it.
interface PriorityMenuProps {
  label: string;
  priority?: string;
  onChange: (priority: string) => void;
  children: ReactNode;
}

export function PriorityMenu({ label, priority, onChange, children }: PriorityMenuProps) {
  return (
    <FieldMenu
      label={label}
      value={priority}
      look={FieldMenuLooks.CELL}
      options={TaskPriorities.ALL.map((each) => ({ value: each.text, label: each.label, icon: <PriorityIcon priority={each} /> }))}
      onChange={onChange}
    >
      {children}
    </FieldMenu>
  );
}
