import type { ReactNode } from 'react';
import { FieldMenu } from '@/pages/tasks-dashboard-review/components/FieldMenu';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// A task's priority, picked from a menu (FieldMenu) of Urgent, High, Medium, Low and No
// priority, each with its icon (PriorityIcon); priority is the one picked, or undefined for
// none, and children the button that opens it, drawn as look says.
interface PriorityMenuProps {
  label: string;
  priority: DemoTask['priority'] | undefined;
  look: 'cell' | 'toolbar';
  onChange: (priority: DemoTask['priority']) => void;
  children: ReactNode;
}

export function PriorityMenu({ label, priority, look, onChange, children }: PriorityMenuProps) {
  return (
    <FieldMenu
      label={label}
      value={priority}
      look={look}
      options={TaskFields.PRIORITIES.map((each) => ({ ...each, icon: <PriorityIcon priority={each.value} /> }))}
      onChange={onChange}
    >
      {children}
    </FieldMenu>
  );
}
