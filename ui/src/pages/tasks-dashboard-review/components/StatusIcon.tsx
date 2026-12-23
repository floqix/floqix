import { CheckCircle, Circle, CircleHalfCircle } from '@mynaui/icons-react';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';

// Where a task stands (status), as a 14px icon, as Linear marks an issue's status: to do,
// an empty ring in light grey; in progress, a ring with half a disc inside it in the working blue; done,
// a check in a ring in the answer green. Screen readers skip it: the label beside it, or
// the row's name, says the rest.
interface StatusIconProps {
  status: DemoTask['status'];
}

export function StatusIcon({ status }: StatusIconProps) {
  if (status === 'doing') return <CircleHalfCircle size={14} aria-hidden="true" className="shrink-0 text-working" />;
  if (status === 'done') return <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />;
  return <Circle size={14} aria-hidden="true" className="shrink-0 text-passive" />;
}
