import { DemoWindow } from '@/pages/task-session-review/components/demo-window/DemoWindow';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import { IndicatorTimeCell } from './components/IndicatorTimeCell';

const COLUMN: SessionColumn = { place: 'last', width: 72, Cell: IndicatorTimeCell };

// Option B's demo: the session's indicator and the time since your last message in it,
// under a Session column header, in Created's place (IndicatorTimeCell).
export function IndicatorTimeDemo() {
  return (
    <DemoWindow
      hint="Point at a time under Session: it turns into Open. Click it, then Tasks to come back. Click the Session column header to sort by what waits on you."
      column={COLUMN}
    />
  );
}
