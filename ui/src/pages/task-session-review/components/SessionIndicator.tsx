import { StatusIndicator } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-indicator/StatusIndicator';
import type { DemoSession } from '@/pages/task-session-review/lib/interfaces/DemoSession';

// What Claude is doing in a session, with the icon that the session's row in the sidebar
// has (StatusIndicator): a spinner, a question mark, an alert, a check or a dot. It takes
// just the icon's 12px, so that the icon starts where a cell's text does.
interface SessionIndicatorProps {
  session: DemoSession;
}

export function SessionIndicator({ session }: SessionIndicatorProps) {
  return (
    <span className="-mx-1 flex shrink-0">
      <StatusIndicator working={session.working} asking={session.asking} failed={session.failed} unread={session.unseen} />
    </span>
  );
}
