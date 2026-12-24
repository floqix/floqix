import type { DemoSession } from './DemoSession.ts';

// What an option's cell is given: the session that picked the row's task up (session), the
// task's ID as the app shows it (displayId), for the cell's accessible name, and what to
// call to open the session (onOpen).
export interface SessionCellProps {
  session: DemoSession;
  displayId: string;
  onOpen: () => void;
}
