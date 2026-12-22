import { CheckCircleSolid, Circle } from '@mynaui/icons-react';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';
import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';

// How the marks draw Myna's icons, as a tab's status mark does: 12px, cropped to the
// 18-unit frame Myna draws in, with the stroke thinned to match.
const ICON = { size: 12, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };

// Where a task stands (status), as a mark at the start of its row and on its ticket: to
// do, an empty ring in light grey (passive); in progress, the blue spinner of a tab whose
// agent works (StatusMark); in review, the green check of an answer that waits for you;
// and done, a filled check in the grey of a quiet tab's dot. It takes a tab's mark's room,
// so a task's title starts where a session's does. Screen readers skip it.
interface TaskMarkProps {
  status: DemoTask['status'];
}

export function TaskMark({ status }: TaskMarkProps) {
  if (status === 'in-progress') return <StatusMark working />;
  if (status === 'in-review') return <StatusMark unread />;
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center px-1.5">
      {status === 'done' ? (
        <CheckCircleSolid {...ICON} className="-mx-0.5 shrink-0 text-status-quiet" />
      ) : (
        <Circle {...ICON} className="-mx-0.5 shrink-0 text-passive" />
      )}
    </span>
  );
}
