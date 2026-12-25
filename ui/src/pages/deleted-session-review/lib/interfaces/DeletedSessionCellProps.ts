import type { ComponentType } from 'react';
import type { MynaIconsProps } from '@mynaui/icons-react';

// What an option's Session cell is given for a task whose session was deleted: the task's
// ID as the app shows it (displayId), the icon picked under the demo (Icon), and what
// starts Claude on the task in a new session (onStart), for an option that offers it there.
export interface DeletedSessionCellProps {
  displayId: string;
  Icon: ComponentType<MynaIconsProps>;
  onStart: () => void;
}
