import type { ReactNode } from 'react';
import { Ban, CheckCircle, Circle, CircleDashed, CircleHalfCircle, Eye, QuestionCircle } from '@mynaui/icons-react';
import type { TaskStatus } from '@/lib/task-status/taskStatus';

// Where a task stands (status), as a 14px icon, as Linear marks an issue's status: no
// status, a dashed ring in light grey; to do, a whole ring in light grey; in progress, a
// ring with half a disc inside it in the working blue; blocked, a ban sign in the danger
// red; user input, a question mark in a ring, and review, an eye, both in the amber of
// what waits on you, as the sidebar marks a session that does; done, a check in a ring in
// the answer green. Screen readers skip it: the words beside it say the rest.
interface StatusIconProps {
  status: TaskStatus;
}

// Each status's icon, by the text the status is saved as. The icons are React's, so they're
// here, in the page, rather than in the status's class, which the main process runs too.
const ICONS = new Map<string, ReactNode>([
  ['none', <CircleDashed size={14} aria-hidden="true" className="shrink-0 text-passive" />],
  ['todo', <Circle size={14} aria-hidden="true" className="shrink-0 text-passive" />],
  ['doing', <CircleHalfCircle size={14} aria-hidden="true" className="shrink-0 text-working" />],
  ['blocked', <Ban size={14} aria-hidden="true" className="shrink-0 text-destructive" />],
  ['input', <QuestionCircle size={14} aria-hidden="true" className="shrink-0 text-needs-input" />],
  ['review', <Eye size={14} aria-hidden="true" className="shrink-0 text-needs-input" />],
  ['done', <CheckCircle size={14} aria-hidden="true" className="shrink-0 text-success" />],
]);

export function StatusIcon({ status }: StatusIconProps) {
  return ICONS.get(status.text);
}
