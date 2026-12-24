import { DemoPanel } from '@/pages/task-edit-review/components/demo-panel/DemoPanel';
import { PencilRow } from './components/PencilRow';

// Option B's demo: every row ends in a pencil, always there, which opens the task
// (PencilRow).
export function PencilDemo() {
  return <DemoPanel hint="Click the pencil at the end of a row, write something, then click Tasks at the top left to come back." Row={PencilRow} endHeading="Edit" />;
}
