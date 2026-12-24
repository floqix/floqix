import type { ReactNode } from 'react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { PriorityIcon } from '@/components/tasks-page/components/PriorityIcon';
import { TaskFields } from '@/components/tasks-page/lib/taskFields';
import type { Task } from '@/lib/bridge';

// A task's priority, picked from a menu (FieldMenu) of Urgent, High, Medium, Low and No
// priority, each with its icon (PriorityIcon): priority is the one picked, or undefined
// for none, as for several tasks at once, and children the button that opens it.
interface PriorityMenuProps {
  label: string;
  priority: Task['priority'] | undefined;
  onChange: (priority: Task['priority']) => void;
  children: ReactNode;
}

export function PriorityMenu({ label, priority, onChange, children }: PriorityMenuProps) {
  return (
    <FieldMenu
      label={label}
      value={priority}
      look="cell"
      options={TaskFields.PRIORITIES.map((each) => ({ ...each, icon: <PriorityIcon priority={each.value} /> }))}
      onChange={onChange}
    >
      {children}
    </FieldMenu>
  );
}
