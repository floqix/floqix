import { DemoPanel } from '@/pages/task-edit-review/components/demo-panel/DemoPanel';
import { WholeRow } from './components/WholeRow';

// Option C's demo: a click anywhere on a row opens the task, but on its checkbox and its
// menus, and a chevron at its end says so (WholeRow).
export function WholeRowDemo() {
  return (
    <DemoPanel
      hint="Click anywhere on a row to open it, even on its date or between its cells. Its checkbox, project, status and priority still do what they did."
      Row={WholeRow}
      endHeading="Open"
    />
  );
}
