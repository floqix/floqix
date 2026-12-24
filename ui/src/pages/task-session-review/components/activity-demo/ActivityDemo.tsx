import { DemoWindow } from '@/pages/task-session-review/components/demo-window/DemoWindow';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import { ActivityCell } from './components/ActivityCell';

const COLUMN: SessionColumn = { place: 'last', width: 148, Cell: ActivityCell };

// Option C's demo: what Claude is doing in the session, in words, under a Session column
// header, in Created's place (ActivityCell).
export function ActivityDemo() {
  return (
    <DemoWindow hint="Watch T-1 under Session: it says each step as Claude takes it. Click it to open the session, then Tasks to come back." column={COLUMN} />
  );
}
