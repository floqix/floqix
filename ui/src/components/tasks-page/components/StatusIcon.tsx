import { Ban, CheckCircle, Circle, CircleDashed, CircleHalfCircle, Eye, QuestionCircle } from '@mynaui/icons-react';
import type { Task } from '@/lib/bridge';

// Where a task stands (status), as a 14px icon, as Linear marks an issue's status: no
// status, a dashed ring in light grey; to do, a whole ring in light grey; in progress, a
// ring with half a disc inside it in the working blue; blocked, a ban sign in the danger
// red; user input, a question mark in a ring, and review, an eye, both in the amber of
// what waits on you, as the sidebar marks a session that does; done, a check in a ring in
// the answer green. Screen readers skip it: the words beside it say the rest.
interface StatusIconProps {
  status: Task['status'];
}

export function StatusIcon({ status }: StatusIconProps) {
  if (status === 'todo') return <Circle size={14} aria-hidden="true" className="shrink-0 text-passive" />;
  if (status === 'doing') return <CircleHalfCircle size={14} aria-hidden="true" className="shrink-0 text-working" />;
  if (status === 'blocked') return <Ban size={14} aria-hidden="true" className="shrink-0 text-destructive" />;
  if (status === 'input') return <QuestionCircle size={14} aria-hidden="true" className="shrink-0 text-needs-input" />;
  if (status === 'review') return <Eye size={14} aria-hidden="true" className="shrink-0 text-needs-input" />;
  if (status === 'done') return <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />;
  return <CircleDashed size={14} aria-hidden="true" className="shrink-0 text-passive" />;
}
