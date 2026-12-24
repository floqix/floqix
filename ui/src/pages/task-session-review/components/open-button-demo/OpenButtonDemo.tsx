import { DemoWindow } from '@/pages/task-session-review/components/demo-window/DemoWindow';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import { OpenButtonCell } from './components/OpenButtonCell';

const COLUMN: SessionColumn = { place: 'last', width: 80, Cell: OpenButtonCell };

// Option D's demo: a button that says Open, with the session's indicator in it, on each
// row whose task a session has picked up (OpenButtonCell).
export function OpenButtonDemo() {
  return <DemoWindow hint="Click Open at the end of a row to go to its session, then Tasks to come back." column={COLUMN} />;
}
