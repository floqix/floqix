import { useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import type { Task } from '@/lib/bridge';
import { DemoTasks } from '../lib/demoTasks';
import { DemoTasksPage } from './DemoTasksPage';

// How long a done task stays in the table, in ms.
const PERIODS = [
  { value: 0, label: 'None' },
  { value: DemoTasks.DAY, label: 'Past day' },
  { value: 7 * DemoTasks.DAY, label: 'Past week' },
  { value: Infinity, label: 'All' },
];

// Option D: a done task stays where it is for a while, a day at first, then hides by
// itself. A menu says for how long, with how many are hidden.
export function RecentlyDoneDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [period, setPeriod] = useState(DemoTasks.DAY);
  const hidden = demo.done().filter((task) => !shows(task)).length;

  function shows(task: Task) {
    return task.status !== 'done' || demo.doneWithin(task, period);
  }

  return (
    <DemoTasksPage
      demo={demo}
      shows={shows}
      control={
        <>
          <FieldMenu<number> label="Done tasks shown" value={period} look="toolbar" options={PERIODS} onChange={setPeriod}>
            <span className="text-muted-foreground">Done</span>
            {PERIODS.find((each) => each.value === period)?.label}
            <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
          </FieldMenu>
          {hidden > 0 && <span className="text-caption text-muted-foreground tabular-nums">{hidden} hidden</span>}
        </>
      }
    />
  );
}
