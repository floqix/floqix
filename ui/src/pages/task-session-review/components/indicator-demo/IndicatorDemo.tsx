import { DemoWindow } from '@/pages/task-session-review/components/demo-window/DemoWindow';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import { IndicatorCell } from './components/IndicatorCell';

const COLUMN: SessionColumn = { place: 'before-name', width: 28, Cell: IndicatorCell };

// Option A's demo: the session's indicator alone, right before the task's name, as the
// sidebar has it before the session's (IndicatorCell).
export function IndicatorDemo() {
  return <DemoWindow hint="Point at the icon before a task's name, then click it to open its session. Click Tasks to come back." column={COLUMN} />;
}
