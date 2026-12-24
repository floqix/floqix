import { DemoPanel } from '@/pages/task-edit-review/components/demo-panel/DemoPanel';
import { EditButtonRow } from './components/EditButtonRow';

// Option A's demo: pointing at a row shows an Edit button beside its name, and the whole of
// the name's cell opens the task (EditButtonRow).
export function EditButtonDemo() {
  return <DemoPanel hint="Point at a row: Edit shows beside its name. Click it, write something, then click Tasks at the top left to come back." Row={EditButtonRow} />;
}
