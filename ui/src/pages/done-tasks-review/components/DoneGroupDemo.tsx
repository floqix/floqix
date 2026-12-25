import { DemoTasks } from '../lib/demoTasks';
import { DemoTasksPage } from './DemoTasksPage';

// Option B: the done tasks in a group of their own at the table's foot, folded at first.
export function DoneGroupDemo() {
  const demo = DemoTasks.useDemoTasks();

  return <DemoTasksPage demo={demo} foldsDone />;
}
