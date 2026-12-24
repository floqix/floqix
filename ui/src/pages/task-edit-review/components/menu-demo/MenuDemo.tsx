import { DemoPanel } from '@/pages/task-edit-review/components/demo-panel/DemoPanel';
import { MenuRow } from './components/MenuRow';

// Option D's demo: every row ends in a ⋮, whose menu starts with Edit, which opens the task
// (MenuRow).
export function MenuDemo() {
  return <DemoPanel hint="Click ⋮ at the end of a row, then Edit. Mark as done and Delete task work too, without selecting the row first." Row={MenuRow} endHeading="Actions" />;
}
