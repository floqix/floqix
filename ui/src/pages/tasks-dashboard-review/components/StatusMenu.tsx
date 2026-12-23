import type { ReactNode } from 'react';
import { FieldMenu } from '@/pages/tasks-dashboard-review/components/FieldMenu';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// A task's status, picked from a menu (FieldMenu) of To do, In progress and Done, each
// with its icon (StatusIcon); status is the one picked, or undefined for none, and children
// the button that opens it, drawn as look says.
interface StatusMenuProps {
  label: string;
  status: DemoTask['status'] | undefined;
  look: 'cell' | 'toolbar';
  onChange: (status: DemoTask['status']) => void;
  children: ReactNode;
}

export function StatusMenu({ label, status, look, onChange, children }: StatusMenuProps) {
  return (
    <FieldMenu
      label={label}
      value={status}
      look={look}
      options={TaskFields.STATUSES.map((each) => ({ ...each, icon: <StatusIcon status={each.value} /> }))}
      onChange={onChange}
    >
      {children}
    </FieldMenu>
  );
}
